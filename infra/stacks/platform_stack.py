"""Plataforma SBG UG en AWS (ADR-009).

Una sola distribucion CloudFront sirve la SPA (S3, OAC) y la API (/api/*, /health)
desde el mismo origen: sin CORS en produccion y con un unico punto para WAF.

    Usuarios (EC) -> CloudFront [+WAF en eventMode]
                       |-- /*              -> S3 (SPA, CloudFront Function rewrite)
                       |-- /api/*, /health -> HTTP API (throttling) -> Lambda (FastAPI/Mangum)
                                                                       |-> Aurora Serverless v2 (0 ACU en reposo)
                                                                       |-> NAT instance -> Firebase certs / Secrets Manager

Modo evento (-c sbg:eventMode=true): Aurora min 0.5 ACU / max 4, WAF activo,
throttling mas alto, retencion de backups 14 dias. Fuera del evento: escala a cero.
"""
import json
import os
import shutil
import subprocess
from pathlib import Path

import aws_cdk as cdk
import jsii
# [DESACTIVADO TEMPORALMENTE — Backend (API, Lambda, Aurora, VPC, WAF) fuera de deploy]
# from aws_cdk import aws_apigatewayv2 as apigwv2
# from aws_cdk import aws_apigatewayv2_integrations as integrations
from aws_cdk import aws_budgets as budgets
from aws_cdk import aws_certificatemanager as acm
from aws_cdk import aws_cloudfront as cloudfront
from aws_cdk import aws_cloudfront_origins as origins
# from aws_cdk import aws_cloudwatch as cw
# from aws_cdk import aws_cloudwatch_actions as cw_actions
# from aws_cdk import aws_ec2 as ec2
# from aws_cdk import aws_ecr_assets as ecr_assets
# from aws_cdk import aws_lambda as lambda_
# from aws_cdk import aws_logs as logs
# from aws_cdk import aws_rds as rds
from aws_cdk import aws_route53 as route53
from aws_cdk import aws_route53_targets as route53_targets
from aws_cdk import aws_s3 as s3
from aws_cdk import aws_s3_deployment as s3deploy
# from aws_cdk import aws_secretsmanager as secretsmanager
# from aws_cdk import aws_sns as sns
# from aws_cdk import aws_sns_subscriptions as sns_subs
# from aws_cdk import aws_wafv2 as wafv2
from constructs import Construct

from .config import PREFIX, SbgConfig
# from .config import API_FUNCTION_NAME, MIGRATE_FUNCTION_NAME, PREFIX, SbgConfig

REPO_ROOT = Path(__file__).resolve().parents[2]
BACKEND_DIR = REPO_ROOT / "backend"
SPA_FUNCTION_FILE = REPO_ROOT / "infra" / "functions" / "spa_rewrite.js"
FRONTEND_DIR = REPO_ROOT / "frontend"


def _frontend_build_env() -> dict:
    """Variables VITE_* del entorno de `cdk deploy` (config web publica de Firebase).

    Se pasan como `environment` del bundling: forman parte del hash del asset, asi un cambio
    de configuracion fuerza un build nuevo aunque el codigo fuente no cambie.
    """
    return {k: v for k, v in sorted(os.environ.items()) if k.startswith("VITE_")}


@jsii.implements(cdk.ILocalBundling)
class _ViteLocalBuild:
    """Build de la SPA con el npm local (sin Docker); los .gz/.br no se suben (CloudFront comprime)."""

    def try_bundle(self, output_dir: str, options=None, **kwargs) -> bool:
        npm = shutil.which("npm")
        if not npm:
            return False  # cae al bundling en Docker
        env = {**os.environ, **(getattr(options, "environment", None) or kwargs.get("environment") or {})}
        if not (FRONTEND_DIR / "node_modules").is_dir():
            subprocess.run([npm, "ci"], cwd=FRONTEND_DIR, env=env, check=True)
        subprocess.run([npm, "run", "build"], cwd=FRONTEND_DIR, env=env, check=True)
        shutil.copytree(FRONTEND_DIR / "dist", output_dir, dirs_exist_ok=True,
                        ignore=shutil.ignore_patterns("*.gz", "*.br"))
        return True
DB_NAME = "sbg_hackathon"


class PlatformStack(cdk.Stack):
    def __init__(self, scope: Construct, construct_id: str, *, cfg: SbgConfig, **kwargs) -> None:
        super().__init__(scope, construct_id, **kwargs)
        # event = cfg.event_mode

        # ==================================================================
        # [DESACTIVADO TEMPORALMENTE — Backend (VPC, NAT, Aurora, Lambdas, API Gateway)
        # fuera de deploy mientras Login y Hackathon están deshabilitados]
        # ==================================================================
        #
        # # ------------------------------------------------------------------ red
        # # Sin NAT Gateway (~33 USD/mes): instancia NAT t4g.micro (~6 USD + IPv4 publica).
        # # La Lambda necesita salida a Internet para los certificados publicos de Firebase
        # # (www.googleapis.com) y para Secrets Manager.
        # # t4g.nano (512 MB) NO sirve: dnf muere por OOM al instalar iptables-services y el
        # # NAT queda sin configurar (las Lambdas agotan el timeout en el init).
        # # cloud-boothook: se ejecuta en CADA arranque (no solo el primero), asi un cambio de
        # # tipo de instancia (stop/start) vuelve a configurar el NAT. Idempotente.
        # nat_user_data = ec2.UserData.custom(
        #     "#cloud-boothook\n"
        #     "#!/bin/bash\n"
        #     "set -u\n"
        #     "rpm -q iptables-services >/dev/null || dnf install -y iptables-services\n"
        #     "systemctl enable --now iptables\n"
        #     "echo 'net.ipv4.ip_forward=1' > /etc/sysctl.d/custom-ip-forwarding.conf\n"
        #     "sysctl -p /etc/sysctl.d/custom-ip-forwarding.conf\n"
        #     "IFACE=$(ip route show default | awk '{print $5; exit}')\n"
        #     "iptables -t nat -C POSTROUTING -o \"$IFACE\" -j MASQUERADE 2>/dev/null"
        #     " || iptables -t nat -A POSTROUTING -o \"$IFACE\" -j MASQUERADE\n"
        #     "iptables -F FORWARD\n"
        #     "service iptables save\n"
        # )
        # nat_provider = ec2.NatProvider.instance_v2(
        #     instance_type=ec2.InstanceType("t4g.micro"),
        #     machine_image=ec2.MachineImage.latest_amazon_linux2023(
        #         cpu_type=ec2.AmazonLinuxCpuType.ARM_64
        #     ),
        #     default_allowed_traffic=ec2.NatTrafficDirection.OUTBOUND_ONLY,
        #     user_data=nat_user_data,
        # )
        # vpc = ec2.Vpc(
        #     self,
        #     "Vpc",
        #     ip_addresses=ec2.IpAddresses.cidr("10.20.0.0/16"),
        #     max_azs=2,
        #     nat_gateways=1,
        #     nat_gateway_provider=nat_provider,
        #     subnet_configuration=[
        #         ec2.SubnetConfiguration(name="public", subnet_type=ec2.SubnetType.PUBLIC, cidr_mask=24),
        #         ec2.SubnetConfiguration(name="app", subnet_type=ec2.SubnetType.PRIVATE_WITH_EGRESS, cidr_mask=24),
        #         ec2.SubnetConfiguration(name="db", subnet_type=ec2.SubnetType.PRIVATE_ISOLATED, cidr_mask=24),
        #     ],
        # )
        # nat_provider.connections.allow_from(ec2.Peer.ipv4(vpc.vpc_cidr_block), ec2.Port.all_traffic())
        # vpc.add_flow_log(
        #     "RejectFlowLog",
        #     destination=ec2.FlowLogDestination.to_cloud_watch_logs(
        #         logs.LogGroup(self, "FlowLogs", retention=logs.RetentionDays.ONE_WEEK,
        #                       removal_policy=cdk.RemovalPolicy.DESTROY)
        #     ),
        #     traffic_type=ec2.FlowLogTrafficType.REJECT,
        # )
        #
        # # ------------------------------------------------------------------ datos
        # # Aurora PostgreSQL Serverless v2 con escalado a cero (min 0 ACU) fuera del evento.
        # cluster = rds.DatabaseCluster(
        #     self,
        #     "Database",
        #     engine=rds.DatabaseClusterEngine.aurora_postgres(
        #         version=rds.AuroraPostgresEngineVersion.of("16.15", "16")
        #     ),
        #     writer=rds.ClusterInstance.serverless_v2("writer", publicly_accessible=False),
        #     serverless_v2_min_capacity=0.5 if event else 0,
        #     serverless_v2_max_capacity=4 if event else 1,
        #     vpc=vpc,
        #     vpc_subnets=ec2.SubnetSelection(subnet_type=ec2.SubnetType.PRIVATE_ISOLATED),
        #     credentials=rds.Credentials.from_generated_secret("sbg_admin", secret_name=f"{PREFIX}/db-admin"),
        #     default_database_name=DB_NAME,
        #     storage_encrypted=True,
        #     deletion_protection=True,
        #     removal_policy=cdk.RemovalPolicy.SNAPSHOT,
        #     copy_tags_to_snapshot=True,
        #     # 08:00 UTC = 03:00 en Ecuador.
        #     backup=rds.BackupProps(retention=cdk.Duration.days(14 if event else 7),
        #                            preferred_window="08:00-08:30"),
        #     cloudwatch_logs_exports=["postgresql"],
        #     cloudwatch_logs_retention=logs.RetentionDays.TWO_WEEKS,
        # )
        # db_secret = cluster.secret
        # assert db_secret is not None
        #
        # # Cabecera secreta CloudFront -> API: impide saltarse WAF llamando a execute-api.
        # origin_verify = secretsmanager.Secret(
        #     self,
        #     "OriginVerifySecret",
        #     secret_name=f"{PREFIX}/origin-verify",
        #     generate_secret_string=secretsmanager.SecretStringGenerator(
        #         exclude_punctuation=True, password_length=40
        #     ),
        # )
        # origin_verify_token = origin_verify.secret_value.unsafe_unwrap()
        #
        # # ------------------------------------------------------------------ cómputo
        # def backend_image(cmd):
        #     return lambda_.DockerImageCode.from_image_asset(
        #         str(BACKEND_DIR),
        #         file="Dockerfile.lambda",
        #         platform=ecr_assets.Platform.LINUX_AMD64,
        #         cmd=cmd,
        #         exclude=["tests", "**/__pycache__", ".env", ".env.*", ".pytest_cache", "content/*.local.*"],
        #     )
        #
        # # Mismo origen que la SPA => CORS solo para origenes extra (Vercel en transicion, localhost).
        # cors_origins = [o.strip() for o in cfg.extra_cors_origins.split(",") if o.strip()]
        # if cfg.domain_name:
        #     cors_origins.insert(0, f"https://{cfg.domain_name}")
        #
        # common_env = {
        #     # ENVIRONMENT=production desactiva los tokens "dev:" de app/core/auth.py.
        #     "ENVIRONMENT": "production",
        #     "DB_SECRET_ARN": db_secret.secret_arn,
        #     "DB_NAME": DB_NAME,
        #     "FIREBASE_PROJECT_ID": cfg.firebase_project_id,
        #     "GOOGLE_CLOUD_PROJECT": cfg.firebase_project_id,
        #     "CORS_ORIGINS": json.dumps(cors_origins),
        # }
        # app_subnets = ec2.SubnetSelection(subnet_type=ec2.SubnetType.PRIVATE_WITH_EGRESS)
        #
        # api_fn = lambda_.DockerImageFunction(
        #     self,
        #     "ApiFunction",
        #     function_name=API_FUNCTION_NAME,
        #     description="FastAPI (Mangum) - Hackathon SBG UG",
        #     code=backend_image(["app.lambda_handler.handler"]),
        #     architecture=lambda_.Architecture.X86_64,
        #     memory_size=1024,
        #     timeout=cdk.Duration.seconds(29),
        #     vpc=vpc,
        #     vpc_subnets=app_subnets,
        #     environment={**common_env, "ORIGIN_VERIFY_TOKEN": origin_verify_token},
        #     # Tope de concurrencia = tope de conexiones a Aurora (1 conexion por entorno).
        #     reserved_concurrent_executions=cfg.reserved_concurrency or None,
        #     log_group=logs.LogGroup(self, "ApiLogs", log_group_name=f"/aws/lambda/{API_FUNCTION_NAME}",
        #                             retention=logs.RetentionDays.ONE_MONTH,
        #                             removal_policy=cdk.RemovalPolicy.DESTROY),
        # )
        # api_alias = lambda_.Alias(
        #     self,
        #     "ApiLiveAlias",
        #     alias_name="live",
        #     version=api_fn.current_version,
        #     provisioned_concurrent_executions=cfg.provisioned_concurrency or None,
        # )
        #
        # challenge_content_secret_name = f"{PREFIX}/challenge-content"
        # challenge_content = secretsmanager.Secret.from_secret_name_v2(
        #     self, "ChallengeContent", challenge_content_secret_name
        # )
        #
        # migrate_fn = lambda_.DockerImageFunction(
        #     self,
        #     "MigrateFunction",
        #     function_name=MIGRATE_FUNCTION_NAME,
        #     description="Alembic upgrade head (invocada por el pipeline)",
        #     code=backend_image(["app.lambda_migrate.handler"]),
        #     architecture=lambda_.Architecture.X86_64,
        #     memory_size=512,
        #     timeout=cdk.Duration.minutes(5),
        #     vpc=vpc,
        #     vpc_subnets=app_subnets,
        #     environment={**common_env, "CHALLENGE_SECRET_NAME": challenge_content_secret_name},
        #     log_group=logs.LogGroup(self, "MigrateLogs", log_group_name=f"/aws/lambda/{MIGRATE_FUNCTION_NAME}",
        #                             retention=logs.RetentionDays.THREE_MONTHS,
        #                             removal_policy=cdk.RemovalPolicy.DESTROY),
        # )
        # challenge_content.grant_read(migrate_fn)
        #
        # for fn in (api_fn, migrate_fn):
        #     db_secret.grant_read(fn)
        #     cluster.connections.allow_default_port_from(fn, "Lambda to Aurora")
        #
        # # ------------------------------------------------------------------ API
        # http_api = apigwv2.HttpApi(
        #     self,
        #     "HttpApi",
        #     api_name=f"{PREFIX}-api",
        #     create_default_stage=False,
        #     default_integration=integrations.HttpLambdaIntegration("ApiIntegration", api_alias),
        # )
        # stage = apigwv2.HttpStage(
        #     self,
        #     "DefaultStage",
        #     http_api=http_api,
        #     stage_name="$default",
        #     auto_deploy=True,
        #     throttle=apigwv2.ThrottleSettings(
        #         rate_limit=100 if event else 20,
        #         burst_limit=200 if event else 40,
        #     ),
        # )
        # access_logs = logs.LogGroup(self, "ApiAccessLogs", retention=logs.RetentionDays.ONE_MONTH,
        #                             removal_policy=cdk.RemovalPolicy.DESTROY)
        # cfn_stage = stage.node.default_child
        # cfn_stage.access_log_settings = apigwv2.CfnStage.AccessLogSettingsProperty(
        #     destination_arn=access_logs.log_group_arn,
        #     format=json.dumps({
        #         "requestId": "$context.requestId",
        #         "ip": "$context.identity.sourceIp",
        #         "method": "$context.httpMethod",
        #         "path": "$context.path",
        #         "status": "$context.status",
        #         "latencyMs": "$context.responseLatency",
        #         "integrationError": "$context.integrationErrorMessage",
        #     }),
        # )
        # api_domain = f"{http_api.api_id}.execute-api.{self.region}.amazonaws.com"

        # ------------------------------------------------------------------ frontend
        site_bucket = s3.Bucket(
            self,
            "SiteBucket",
            bucket_name=f"{cfg.resource_prefix}-site-{self.account}",
            block_public_access=s3.BlockPublicAccess.BLOCK_ALL,
            encryption=s3.BucketEncryption.S3_MANAGED,
            enforce_ssl=True,
            versioned=True,
            removal_policy=cdk.RemovalPolicy.RETAIN,
            lifecycle_rules=[
                s3.LifecycleRule(
                    noncurrent_version_expiration=cdk.Duration.days(30),
                    abort_incomplete_multipart_upload_after=cdk.Duration.days(7),
                )
            ],
        )

        # [DESACTIVADO TEMPORALMENTE — Firebase Auth fuera de deploy]
        # firebase_auth_domain = (
        #     f"https://{cfg.firebase_project_id}.firebaseapp.com" if cfg.firebase_project_id
        #     else "https://*.firebaseapp.com"
        # )
        # CSP para SPA estatica (sin dominios de Firebase Auth mientras login esta desactivado).
        csp = "; ".join([
            "default-src 'self'",
            "script-src 'self'",
            # "script-src 'self' https://apis.google.com",
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "font-src 'self' data: https://fonts.gstatic.com",
            "img-src 'self' data: blob: https:",
            "connect-src 'self'",
            # "connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com",
            # Mapa (Google Maps embed) y video (Google Drive preview) de /aws/new.
            "frame-src 'self' https://www.google.com https://maps.google.com https://drive.google.com",
            # f"frame-src 'self' {firebase_auth_domain} https://accounts.google.com",
            "worker-src 'self' blob:",
            "child-src 'self' blob:",
            "manifest-src 'self'",
            "object-src 'none'",
            "base-uri 'self'",
        ])
        headers_policy = cloudfront.ResponseHeadersPolicy(
            self,
            "SecurityHeaders",
            response_headers_policy_name=f"{cfg.resource_prefix}-security-headers",
            security_headers_behavior=cloudfront.ResponseSecurityHeadersBehavior(
                content_security_policy=cloudfront.ResponseHeadersContentSecurityPolicy(
                    content_security_policy=csp, override=True),
                content_type_options=cloudfront.ResponseHeadersContentTypeOptions(override=True),
                frame_options=cloudfront.ResponseHeadersFrameOptions(
                    frame_option=cloudfront.HeadersFrameOption.SAMEORIGIN, override=True),
                referrer_policy=cloudfront.ResponseHeadersReferrerPolicy(
                    referrer_policy=cloudfront.HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN,
                    override=True),
                strict_transport_security=cloudfront.ResponseHeadersStrictTransportSecurity(
                    access_control_max_age=cdk.Duration.seconds(63072000),
                    include_subdomains=True, preload=True, override=True),
            ),
            custom_headers_behavior=cloudfront.ResponseCustomHeadersBehavior(custom_headers=[
                # [DESACTIVADO TEMPORALMENTE — camera=(self) solo se usa en Check-in QR]
                cloudfront.ResponseCustomHeader(
                    header="Permissions-Policy",
                    value="camera=(), microphone=(), geolocation=(), browsing-topics=()",
                    override=True),
            ]),
        )

        spa_rewrite = cloudfront.Function(
            self,
            "SpaRewrite",
            function_name=f"{cfg.resource_prefix}-spa-rewrite",
            runtime=cloudfront.FunctionRuntime.JS_2_0,
            code=cloudfront.FunctionCode.from_file(file_path=str(SPA_FUNCTION_FILE)),
        )

        # [DESACTIVADO TEMPORALMENTE — API behavior y WAF fuera de deploy]
        # api_behavior = cloudfront.BehaviorOptions(
        #     origin=origins.HttpOrigin(
        #         api_domain,
        #         protocol_policy=cloudfront.OriginProtocolPolicy.HTTPS_ONLY,
        #         custom_headers={"x-origin-verify": origin_verify_token},
        #         read_timeout=cdk.Duration.seconds(30),
        #     ),
        #     viewer_protocol_policy=cloudfront.ViewerProtocolPolicy.HTTPS_ONLY,
        #     allowed_methods=cloudfront.AllowedMethods.ALLOW_ALL,
        #     cache_policy=cloudfront.CachePolicy.CACHING_DISABLED,
        #     origin_request_policy=cloudfront.OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER,
        #     response_headers_policy=headers_policy,
        #     compress=True,
        # )
        #
        # web_acl_arn = self._web_acl().attr_arn if event else None

        certificate = None
        domain_names = None
        if cfg.domain_name and cfg.certificate_arn:
            certificate = acm.Certificate.from_certificate_arn(self, "Certificate", cfg.certificate_arn)
            domain_names = [cfg.domain_name]

        distribution = cloudfront.Distribution(
            self,
            "Distribution",
            comment="SBG UG - SPA (sitio estatico)",
            default_root_object="index.html",
            default_behavior=cloudfront.BehaviorOptions(
                origin=origins.S3BucketOrigin.with_origin_access_control(site_bucket),
                viewer_protocol_policy=cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
                # Respeta el Cache-Control de cada objeto (immutable en /assets, no-cache en index.html)
                # y comprime gzip + brotli en el borde.
                cache_policy=cloudfront.CachePolicy.CACHING_OPTIMIZED,
                compress=True,
                response_headers_policy=headers_policy,
                function_associations=[cloudfront.FunctionAssociation(
                    function=spa_rewrite, event_type=cloudfront.FunctionEventType.VIEWER_REQUEST)],
            ),
            # additional_behaviors={"/api/*": api_behavior, "/health": api_behavior},
            price_class=cloudfront.PriceClass.PRICE_CLASS_ALL,  # incluye bordes de Sudamerica
            http_version=cloudfront.HttpVersion.HTTP2_AND_3,
            domain_names=domain_names,
            certificate=certificate,
            minimum_protocol_version=(cloudfront.SecurityPolicyProtocol.TLS_V1_2_2021
                                      if certificate else None),
            # web_acl_id=web_acl_arn,
        )

        if cfg.domain_name and cfg.hosted_zone_id and cfg.hosted_zone_name and certificate:
            zone = route53.HostedZone.from_hosted_zone_attributes(
                self, "Zone", hosted_zone_id=cfg.hosted_zone_id, zone_name=cfg.hosted_zone_name)
            target = route53.RecordTarget.from_alias(route53_targets.CloudFrontTarget(distribution))
            route53.ARecord(self, "AliasA", zone=zone, record_name=cfg.domain_name, target=target, delete_existing=True)
            route53.AaaaRecord(self, "AliasAAAA", zone=zone, record_name=cfg.domain_name, target=target, delete_existing=True)

        # ------------------------------------------------------------------ SPA -> S3
        # El stack compila el frontend y lo publica: sin esto el bucket queda vacio tras crear
        # el stack y CloudFront no tiene nada que servir. Mismas politicas de cache que el
        # workflow (y que vercel.json). prune=False: no borrar assets con hash viejos que
        # index.html cacheados aun referencian.
        site_source = s3deploy.Source.asset(
            str(FRONTEND_DIR),
            exclude=["node_modules", "dist", ".vite"],
            asset_hash_type=cdk.AssetHashType.SOURCE,
            bundling=cdk.BundlingOptions(
                image=cdk.DockerImage.from_registry("public.ecr.aws/docker/library/node:20"),
                environment=_frontend_build_env(),
                local=_ViteLocalBuild(),
                command=["bash", "-c",
                         "npm ci --cache /tmp/.npm && npm run build && cp -r dist/. /asset-output/"
                         " && find /asset-output \\( -name '*.gz' -o -name '*.br' \\) -delete"],
                user="root",
            ),
        )

        def site_deployment(cid, cache_control, include=None, exclude=None, **extra):
            return s3deploy.BucketDeployment(
                self, cid,
                sources=[site_source],
                destination_bucket=site_bucket,
                prune=False,
                include=include,
                exclude=exclude,
                cache_control=[s3deploy.CacheControl.from_string(cache_control)],
                memory_limit=1024,
                **extra,
            )

        deploy_assets = site_deployment(
            "SiteAssets", "public, max-age=31536000, immutable", include=["assets/*"], exclude=["*"])
        deploy_images = site_deployment(
            "SiteImages", "public, max-age=86400, stale-while-revalidate=604800",
            include=["images/*"], exclude=["*"])
        deploy_root = site_deployment(
            "SiteRootFiles", "public, max-age=3600",
            exclude=["assets/*", "images/*", "*.html"])
        # Todos los *.html (index.html raiz y subrutas SEO pre-generadas) al final y sin cache,
        # para que apunten a assets ya publicados; invalida CloudFront.
        deploy_index = site_deployment(
            "SiteIndex", "no-cache", include=["*.html"], exclude=["*"],
            distribution=distribution, distribution_paths=["/*"])
        deploy_index.node.add_dependency(deploy_assets, deploy_images, deploy_root)

        # ------------------------------------------------------------------ observabilidad
        # [DESACTIVADO TEMPORALMENTE — Alarmas de API, Aurora y NAT fuera de deploy]
        # topic = sns.Topic(self, "AlarmTopic", topic_name=f"{PREFIX}-alarms")
        # if cfg.alarm_email:
        #     topic.add_subscription(sns_subs.EmailSubscription(cfg.alarm_email))
        # alarm_action = cw_actions.SnsAction(topic)
        # five_min = cdk.Duration.minutes(5)
        #
        # alarms = [
        #     api_fn.metric_errors(period=five_min).create_alarm(
        #         self, "ApiErrorsAlarm", alarm_name=f"{PREFIX}-api-errors",
        #         threshold=5, evaluation_periods=1,
        #         treat_missing_data=cw.TreatMissingData.NOT_BREACHING),
        #     api_fn.metric_throttles(period=five_min).create_alarm(
        #         self, "ApiThrottlesAlarm", alarm_name=f"{PREFIX}-api-throttles",
        #         threshold=1, evaluation_periods=1,
        #         treat_missing_data=cw.TreatMissingData.NOT_BREACHING),
        #     http_api.metric_server_error(period=five_min).create_alarm(
        #         self, "Api5xxAlarm", alarm_name=f"{PREFIX}-api-5xx",
        #         threshold=10, evaluation_periods=1,
        #         treat_missing_data=cw.TreatMissingData.NOT_BREACHING),
        #     cw.Metric(namespace="AWS/RDS", metric_name="ACUUtilization",
        #               dimensions_map={"DBClusterIdentifier": cluster.cluster_identifier},
        #               statistic="Average", period=five_min).create_alarm(
        #         self, "DbAcuAlarm", alarm_name=f"{PREFIX}-db-acu-high",
        #         threshold=90, evaluation_periods=3,
        #         treat_missing_data=cw.TreatMissingData.NOT_BREACHING),
        # ]
        # for i, instance in enumerate(nat_provider.gateway_instances):
        #     alarms.append(cw.Metric(
        #         namespace="AWS/EC2", metric_name="StatusCheckFailed",
        #         dimensions_map={"InstanceId": instance.instance_id},
        #         statistic="Maximum", period=five_min).create_alarm(
        #         self, f"NatStatusAlarm{i}", alarm_name=f"{PREFIX}-nat-status-{i}",
        #         threshold=1, evaluation_periods=2,
        #         treat_missing_data=cw.TreatMissingData.BREACHING))
        # for alarm in alarms:
        #     alarm.add_alarm_action(alarm_action)

        if cfg.alarm_email:
            # include_credit=False: con creditos AWS el costo neto es ~0 y el presupuesto nunca alertaria.
            budgets.CfnBudget(
                self,
                "MonthlyBudget",
                budget=budgets.CfnBudget.BudgetDataProperty(
                    budget_name=f"{cfg.resource_prefix}-monthly",
                    budget_type="COST",
                    time_unit="MONTHLY",
                    budget_limit=budgets.CfnBudget.SpendProperty(
                        amount=cfg.monthly_budget_usd, unit="USD"),
                    cost_types=budgets.CfnBudget.CostTypesProperty(
                        include_credit=False, include_refund=False),
                ),
                notifications_with_subscribers=[
                    budgets.CfnBudget.NotificationWithSubscribersProperty(
                        notification=budgets.CfnBudget.NotificationProperty(
                            comparison_operator="GREATER_THAN",
                            notification_type=kind, threshold=pct, threshold_type="PERCENTAGE"),
                        subscribers=[budgets.CfnBudget.SubscriberProperty(
                            address=cfg.alarm_email, subscription_type="EMAIL")],
                    )
                    for kind, pct in (("ACTUAL", 80), ("FORECASTED", 100))
                ],
            )

        # ------------------------------------------------------------------ outputs
        cdk.CfnOutput(self, "SiteBucketName", value=site_bucket.bucket_name)
        cdk.CfnOutput(self, "DistributionId", value=distribution.distribution_id)
        cdk.CfnOutput(self, "DistributionDomain", value=distribution.distribution_domain_name)
        cdk.CfnOutput(self, "PublicUrl", value=f"https://{cfg.domain_name or distribution.distribution_domain_name}")
        # [DESACTIVADO TEMPORALMENTE — Outputs de backend fuera de deploy]
        # cdk.CfnOutput(self, "MigrateFunctionName", value=migrate_fn.function_name)
        # cdk.CfnOutput(self, "DbSecretArn", value=db_secret.secret_arn)
        # cdk.CfnOutput(self, "DirectApiEndpoint", value=http_api.api_endpoint,
        #               description="Debe responder 403: el trafico valido entra por CloudFront")

    # [DESACTIVADO TEMPORALMENTE — WAF solo se usa con API en modo evento]
    # def _web_acl(self) -> wafv2.CfnWebACL:
    #     """WAF solo en modo evento (~5 USD/mes + 1 USD/regla, prorrateado por hora)."""
    #
    #     def visibility(name: str):
    #         return wafv2.CfnWebACL.VisibilityConfigProperty(
    #             cloud_watch_metrics_enabled=True, metric_name=name, sampled_requests_enabled=True)
    #
    #     def managed(name: str, priority: int, count_only: bool):
    #         return wafv2.CfnWebACL.RuleProperty(
    #             name=name,
    #             priority=priority,
    #             override_action=wafv2.CfnWebACL.OverrideActionProperty(
    #                 **({"count": {}} if count_only else {"none": {}})),
    #             statement=wafv2.CfnWebACL.StatementProperty(
    #                 managed_rule_group_statement=wafv2.CfnWebACL.ManagedRuleGroupStatementProperty(
    #                     vendor_name="AWS", name=name)),
    #             visibility_config=visibility(name),
    #         )
    #
    #     # Limite alto por IP: todo el campus puede salir por una sola IP NAT de la universidad.
    #     rate_limit = wafv2.CfnWebACL.RuleProperty(
    #         name="ApiRateLimitPerIp",
    #         priority=0,
    #         action=wafv2.CfnWebACL.RuleActionProperty(block={}),
    #         statement=wafv2.CfnWebACL.StatementProperty(
    #             rate_based_statement=wafv2.CfnWebACL.RateBasedStatementProperty(
    #                 limit=3000,
    #                 aggregate_key_type="IP",
    #                 evaluation_window_sec=300,
    #                 scope_down_statement=wafv2.CfnWebACL.StatementProperty(
    #                     byte_match_statement=wafv2.CfnWebACL.ByteMatchStatementProperty(
    #                         field_to_match=wafv2.CfnWebACL.FieldToMatchProperty(uri_path={}),
    #                         positional_constraint="STARTS_WITH",
    #                         search_string="/api/",
    #                         text_transformations=[wafv2.CfnWebACL.TextTransformationProperty(
    #                             priority=0, type="NONE")],
    #                     )
    #                 ),
    #             )
    #         ),
    #         visibility_config=visibility("ApiRateLimitPerIp"),
    #     )
    #
    #     return wafv2.CfnWebACL(
    #         self,
    #         "WebAcl",
    #         name=f"{PREFIX}-event-acl",
    #         scope="CLOUDFRONT",
    #         default_action=wafv2.CfnWebACL.DefaultActionProperty(allow={}),
    #         visibility_config=visibility(f"{PREFIX}-event-acl"),
    #         rules=[
    #             rate_limit,
    #             managed("AWSManagedRulesKnownBadInputsRuleSet", 1, count_only=False),
    #             # En COUNT primero: textos libres de entregas pueden disparar falsos positivos XSS/size.
    #             managed("AWSManagedRulesCommonRuleSet", 2, count_only=True),
    #         ],
    #     )

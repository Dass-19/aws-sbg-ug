"""Federacion OIDC GitHub Actions -> AWS, sin llaves de larga duracion (ADR-009).

Se despliega UNA vez con credenciales de administrador:
    cdk deploy SbgUgGithubOidc
Si la cuenta ya tiene el proveedor token.actions.githubusercontent.com,
pasar -c sbg:existingOidcProviderArn=<arn>.
"""
import aws_cdk as cdk
from aws_cdk import aws_iam as iam
from constructs import Construct

from .config import SbgConfig

GITHUB_OIDC_HOST = "token.actions.githubusercontent.com"


class GithubOidcStack(cdk.Stack):
    def __init__(self, scope: Construct, construct_id: str, *, cfg: SbgConfig, **kwargs) -> None:
        super().__init__(scope, construct_id, **kwargs)

        if not cfg.github_repo:
            raise ValueError("Falta el contexto sbg:githubRepo (owner/repo)")

        existing_arn = self.node.try_get_context("sbg:existingOidcProviderArn")
        if existing_arn:
            provider_arn = existing_arn
        else:
            provider = iam.CfnOIDCProvider(
                self,
                "GithubOidcProvider",
                url=f"https://{GITHUB_OIDC_HOST}",
                client_id_list=["sts.amazonaws.com"],
            )
            provider_arn = provider.attr_arn

        # Solo jobs que declaren `environment: <github_environment>` en este repo
        # pueden asumir el rol (el environment permite exigir aprobacion manual).
        # Soporta tanto el formato clásico (`repo:owner/repo:environment:env`) como
        # el formato con IDs inmutables de GitHub (`repo:owner@id/repo@id:environment:env`).
        owner, repo_name = cfg.github_repo.split("/", 1)
        allowed_subs = [
            f"repo:{owner}/{repo_name}:environment:{cfg.github_environment}",
            f"repo:{owner}@*/{repo_name}@*:environment:{cfg.github_environment}",
        ]
        principal = iam.FederatedPrincipal(
            provider_arn,
            conditions={
                "StringEquals": {
                    f"{GITHUB_OIDC_HOST}:aud": "sts.amazonaws.com",
                },
                "StringLike": {
                    f"{GITHUB_OIDC_HOST}:sub": allowed_subs,
                },
            },
            assume_role_action="sts:AssumeRoleWithWebIdentity",
        )

        role = iam.Role(
            self,
            "GithubDeployRole",
            role_name=f"{cfg.resource_prefix}-github-deploy",
            assumed_by=principal,
            max_session_duration=cdk.Duration.hours(1),
            description="Rol asumido por GitHub Actions (OIDC) para desplegar el portal AWS SBG",
        )

        acct, region = self.account, self.region

        # cdk deploy: el rol solo puede asumir los roles del bootstrap de CDK.
        role.add_to_policy(
            iam.PolicyStatement(
                actions=["sts:AssumeRole"],
                resources=[f"arn:aws:iam::{acct}:role/cdk-hnb659fds-*-{acct}-{region}"],
            )
        )
        # Migraciones Alembic.
        role.add_to_policy(
            iam.PolicyStatement(
                actions=["lambda:InvokeFunction"],
                resources=[f"arn:aws:lambda:{region}:{acct}:function:{cfg.migrate_function_name}"],
            )
        )
        # Publicacion del frontend en S3 + invalidacion de CloudFront.
        site_bucket = f"{cfg.resource_prefix}-site-{acct}"
        role.add_to_policy(
            iam.PolicyStatement(
                actions=["s3:ListBucket"],
                resources=[f"arn:aws:s3:::{site_bucket}"],
            )
        )
        role.add_to_policy(
            iam.PolicyStatement(
                actions=["s3:PutObject", "s3:DeleteObject", "s3:GetObject"],
                resources=[f"arn:aws:s3:::{site_bucket}/*"],
            )
        )
        role.add_to_policy(
            iam.PolicyStatement(
                actions=["cloudfront:CreateInvalidation", "cloudfront:GetInvalidation"],
                resources=[f"arn:aws:cloudfront::{acct}:distribution/*"],
            )
        )
        # Leer outputs del stack (bucket, distribucion, URL).
        role.add_to_policy(
            iam.PolicyStatement(
                actions=["cloudformation:DescribeStacks"],
                resources=[f"arn:aws:cloudformation:{region}:{acct}:stack/{cfg.platform_stack_name}/*"],
            )
        )

        cdk.CfnOutput(self, "DeployRoleArn", value=role.role_arn,
                      description="Guardar como variable AWS_DEPLOY_ROLE_ARN del environment de GitHub")

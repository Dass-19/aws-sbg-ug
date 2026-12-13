"""Configuracion leida del contexto CDK (cdk.json o -c clave=valor)."""
from dataclasses import dataclass

import aws_cdk as cdk

# Nombres fijos: el rol de despliegue los referencia sin depender de outputs.
PREFIX = "sbg-ug"
API_FUNCTION_NAME = f"{PREFIX}-api"
MIGRATE_FUNCTION_NAME = f"{PREFIX}-migrate"


def _bool(value) -> bool:
    return str(value).strip().lower() in ("1", "true", "yes", "on")


@dataclass(frozen=True)
class SbgConfig:
    resource_prefix: str
    oidc_stack_name: str
    platform_stack_name: str
    github_repo: str
    github_environment: str
    firebase_project_id: str
    domain_name: str
    certificate_arn: str
    hosted_zone_id: str
    hosted_zone_name: str
    extra_cors_origins: str
    alarm_email: str
    monthly_budget_usd: int
    event_mode: bool
    reserved_concurrency: int
    provisioned_concurrency: int

    @property
    def api_function_name(self) -> str:
        return f"{self.resource_prefix}-api"

    @property
    def migrate_function_name(self) -> str:
        return f"{self.resource_prefix}-migrate"

    @staticmethod
    def from_context(app: cdk.App) -> "SbgConfig":
        def ctx(key, default=""):
            value = app.node.try_get_context(f"sbg:{key}")
            return default if value is None or value == "" else value

        return SbgConfig(
            resource_prefix=str(ctx("resourcePrefix", PREFIX)),
            oidc_stack_name=str(ctx("oidcStackName", "SbgUgGithubOidc")),
            platform_stack_name=str(ctx("platformStackName", "SbgUgPlatform")),
            github_repo=str(ctx("githubRepo")),
            github_environment=str(ctx("githubEnvironment", "aws-prod")),
            firebase_project_id=str(ctx("firebaseProjectId")),
            domain_name=str(ctx("domainName")),
            certificate_arn=str(ctx("certificateArn")),
            hosted_zone_id=str(ctx("hostedZoneId")),
            hosted_zone_name=str(ctx("hostedZoneName")),
            extra_cors_origins=str(ctx("extraCorsOrigins")),
            alarm_email=str(ctx("alarmEmail")),
            monthly_budget_usd=int(ctx("monthlyBudgetUsd", 25)),
            event_mode=_bool(ctx("eventMode", False)),
            reserved_concurrency=int(ctx("reservedConcurrency", 0)),
            provisioned_concurrency=int(ctx("provisionedConcurrency", 0)),
        )

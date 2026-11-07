#!/usr/bin/env python3
"""App CDK del despliegue AWS de SBG UG (ADR-009).

Stacks:
- SbgUgGithubOidc: proveedor OIDC de GitHub + rol de despliegue (se despliega una vez, a mano).
- SbgUgPlatform:   VPC, Aurora Serverless v2, Lambda (FastAPI), HTTP API, S3 + CloudFront, WAF, alarmas.

Todo vive en us-east-1: CloudFront exige certificados ACM y WAF (scope CLOUDFRONT) en esa region.
"""
import os

import aws_cdk as cdk

from stacks.config import SbgConfig
from stacks.github_oidc_stack import GithubOidcStack
from stacks.platform_stack import PlatformStack

app = cdk.App()
cfg = SbgConfig.from_context(app)

env = cdk.Environment(
    account=os.environ.get("CDK_DEFAULT_ACCOUNT"),
    region="us-east-1",
)

GithubOidcStack(app, "SbgUgGithubOidc", cfg=cfg, env=env)
PlatformStack(app, "SbgUgPlatform", cfg=cfg, env=env)

cdk.Tags.of(app).add("project", "sbg-ug-hackathon")
cdk.Tags.of(app).add("managed-by", "cdk")
app.synth()

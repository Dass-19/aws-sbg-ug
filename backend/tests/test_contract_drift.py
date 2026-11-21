"""Contract drift tests between FastAPI app.openapi() and .aos/contracts/http/hackathon.openapi.yaml."""
from pathlib import Path
from typing import Any

import yaml

from app.main import app

CONTRACT_PATH = (
    Path(__file__).resolve().parents[2]
    / ".aos"
    / "contracts"
    / "http"
    / "hackathon.openapi.yaml"
)
HTTP_METHODS = {"get", "post", "put", "patch", "delete", "head", "options"}
VALID_ROLES = {"public", "participant", "judge", "organizer", "admin"}


def _load_contract() -> dict[str, Any]:
    with CONTRACT_PATH.open("r", encoding="utf-8") as fh:
        return yaml.safe_load(fh)


def _extract_ops(paths_dict: dict[str, Any], prefix: str = "") -> set[tuple[str, str]]:
    ops: set[tuple[str, str]] = set()
    for path, path_item in (paths_dict or {}).items():
        if prefix and not path.startswith(prefix):
            continue
        if not isinstance(path_item, dict):
            continue
        for method in path_item:
            if method.lower() in HTTP_METHODS:
                ops.add((method.upper(), path))
    return ops


def _collect_schema_properties(schema: dict[str, Any]) -> dict[str, Any]:
    props = dict(schema.get("properties") or {})
    for sub in schema.get("allOf") or []:
        if isinstance(sub, dict):
            props.update(sub.get("properties") or {})
    return props


def test_contract_and_code_operations_match():
    """Verify FastAPI /api/v1 routes and OpenAPI contract match in both directions."""
    spec = _load_contract()
    code_ops = _extract_ops(app.openapi()["paths"], prefix="/api/v1/")
    contract_ops = _extract_ops(spec.get("paths", {}))

    only_in_code = sorted(code_ops - contract_ops)
    only_in_contract = sorted(contract_ops - code_ops)

    assert not only_in_code and not only_in_contract, (
        f"Deriva contrato <-> código: "
        f"only_in_code={only_in_code}, only_in_contract={only_in_contract}"
    )


def test_contract_security_roles_and_schemas():
    """Verify security scheme, x-roles metadata, forbidden routes, and updated TRD §7 schemas."""
    spec = _load_contract()

    assert spec.get("openapi") == "3.1.0"

    schemes = spec.get("components", {}).get("securitySchemes", {})
    assert "bearer" in schemes
    assert schemes["bearer"].get("type") == "http"
    assert schemes["bearer"].get("scheme") == "bearer"

    paths = spec.get("paths", {})
    assert "put" not in paths.get("/api/v1/challenge", {})
    assert "post" not in paths.get("/api/v1/evaluations/score", {})

    for path, path_item in paths.items():
        for method, op in path_item.items():
            if method.lower() not in HTTP_METHODS:
                continue
            roles = op.get("x-roles")
            assert isinstance(roles, list) and len(roles) > 0, (
                f"{method.upper()} {path} debe declarar x-roles"
            )
            assert set(roles) <= VALID_ROLES, (
                f"{method.upper()} {path} contiene roles inválidos: {roles}"
            )

    schemas = spec.get("components", {}).get("schemas", {})
    role_enum = schemas.get("Role", {}).get("enum", [])
    assert "admin" in role_enum

    assert "TeamMemberPublic" in schemas
    public_props = _collect_schema_properties(schemas["TeamMemberPublic"])
    assert {"id", "full_name", "university", "github_login", "role", "checked_in"} <= set(public_props)
    assert "email" not in public_props
    assert "qr_code_hash" not in public_props

    assert "UserProfile" in schemas
    assert "github_login" in _collect_schema_properties(schemas["UserProfile"])
    assert "UserUpdate" in schemas
    assert "github_login" in _collect_schema_properties(schemas["UserUpdate"])

    live_schemas = app.openapi().get("components", {}).get("schemas", {})
    for schema_name in ("TeamMemberPublic", "UserProfile", "UserUpdate"):
        assert "github_login" in _collect_schema_properties(live_schemas[schema_name])

    assert "TeamMemberDetail" in schemas
    member_detail_props = _collect_schema_properties(schemas["TeamMemberDetail"])
    assert member_detail_props.get("user", {}).get("$ref") == "#/components/schemas/TeamMemberPublic"

    team_detail_props = _collect_schema_properties(schemas["TeamDetail"])
    assert (
        team_detail_props.get("members", {}).get("items", {}).get("$ref")
        == "#/components/schemas/TeamMemberDetail"
    )

    submission_props = _collect_schema_properties(schemas["SubmissionDetail"])
    assert "auto_submitted" in submission_props

    team_rank_props = _collect_schema_properties(schemas["TeamRank"])
    assert {
        "rank",
        "team_id",
        "team_name",
        "project_name",
        "final_score",
        "judges_complete",
        "judges_partial",
        "auto_submitted",
        "tied_with_previous",
    } <= set(team_rank_props)

    judges_status_props = _collect_schema_properties(schemas["JudgesStatus"])
    assert {
        "generated_at",
        "deadline_at",
        "criteria_count",
        "submissions_total",
        "judges",
        "submissions",
    } <= set(judges_status_props)

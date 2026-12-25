"""Verify resume content, relationships, privacy, and CMS compatibility in isolation."""
import copy
import json
from pathlib import Path
import shutil
import tempfile

from experience_contracts import ROOT, request, start, stop


EXPECTED_DATES = {
    "Weston Solutions": ("2024-07", None, True),
    "Kamine Technology Group": ("2022-06", "2024-03", False),
    "BLAST Media LLC": ("2021-03", "2022-11", False),
    "Lilo Consulting LLC": ("2022-04", "2022-07", False),
    "Genspark / Pyramid Consulting": ("2021-12", "2022-06", False),
}


def main():
    with tempfile.TemporaryDirectory(prefix="portfolio-resume-test-") as temporary:
        root = Path(temporary)
        shutil.copytree(ROOT / "Content", root / "Content")
        profile_path = root / "Content/profile.json"
        profile = json.loads(profile_path.read_text())
        profile.update(phoneNumber="PRIVATE_PHONE_SENTINEL", zipCode="PRIVATE_ZIP_SENTINEL",
                       personalEmail="PRIVATE_EMAIL_SENTINEL", privateContact={"phone": "PRIVATE_NESTED_SENTINEL"})
        profile_path.write_text(json.dumps(profile))
        process, log, base = start(root, "Development")
        try:
            status, resume = request(base, "/api/resume")
            assert status == 200
            assert set(resume["profile"]) == {"id", "name", "title", "location", "summary"}
            assert resume["profile"]["name"] == "Raul Rodriguez"
            assert resume["profile"]["title"] == "Full-Stack Software Engineer"
            assert resume["profile"]["location"] == "Allentown, Pennsylvania"
            assert len(resume["profile"]["summary"]) == 3
            assert "PRIVATE_" not in json.dumps(resume), "Private fields leaked from source JSON"
            assert len(resume["experience"]) == 5
            assert {item["company"] for item in resume["experience"]} == set(EXPECTED_DATES)
            for item in resume["experience"]:
                assert (item["startDate"], item["endDate"], item["current"]) == EXPECTED_DATES[item["company"]]
                assert item["datesConfirmed"] is True
            catalog = request(base, "/api/technologies")[1]
            assert catalog["technologies"] == resume["technologies"]
            technologies = {item["id"]: item for item in resume["technologies"]}
            categories = {item["id"] for item in resume["technologyCategories"]}
            assert len(technologies) == len(resume["technologies"])
            assert all(item["categoryId"] in categories for item in technologies.values())
            assert len(categories) == 5
            assert all(item["technologyIds"] and all(identity in technologies for identity in item["technologyIds"])
                       for item in resume["experience"])
            education = resume["education"][0]
            assert education["institution"] == "Northampton Community College"
            assert education["status"] == "Some college, no degree"
            assert education["fieldOfStudy"] == "Computer Science"
            assert "according to the supplied" in education["note"]
            assert len(resume["professionalDevelopment"]) == 3
            all_content = json.dumps(resume, ensure_ascii=False)
            for quantity in ["approximately 20%", "more than five", "more than three", "20–30 JIRA tickets",
                             "more than 50 bugs", "within four months", "more than 20 musicians",
                             "more than ten reusable Vue components", "more than 100 hours"]:
                assert quantity in all_content, quantity
            assert all(name not in all_content for name in ["LifeOS", "Manifest Money", "GasRadar"])
            # Existing experience consumers continue receiving display names.
            entries = request(base, "/api/admin/experience")[1]
            weston = next(entry for entry in entries if entry["details"]["company"] == "Weston Solutions")
            details = copy.deepcopy(weston["details"])
            assert details["technologies"] == [technologies[identity]["name"] for identity in details["technologyIds"]]
            # Canonical IDs override a mismatched display label sent by a client.
            details["technologies"] = ["Incorrect display label"]
            updated = request(base, f"/api/admin/experience/{weston['id']}", "PUT", details)
            assert updated[0] == 200
            assert updated[1]["details"]["technologies"] == weston["details"]["technologies"]
            assert updated[1]["details"]["location"] == "Remote"
            details["status"] = "draft"
            assert request(base, f"/api/admin/experience/{weston['id']}", "PUT", details)[0] == 200
            assert len(request(base, "/api/resume")[1]["experience"]) == 4
            assert all(item["id"] != weston["id"] for item in request(base, "/api/resume")[1]["experience"])
            invalid = dict(details, technologyIds=["missing-reference"])
            assert request(base, f"/api/admin/experience/{weston['id']}", "PUT", invalid)[0] == 400
            # Public source changes are read from the API rather than a React constant.
            profile["name"] = "API-backed test name"
            profile_path.write_text(json.dumps(profile))
            assert request(base, "/api/resume")[1]["profile"]["name"] == "API-backed test name"
            # The earlier WordPress-compatible integrations remain available.
            for route in ["personal_portfolio", "tech_skills", "testimonials", "portfolio_item", "envira-gallery"]:
                status, content = request(base, "/wp-json/wp/v2/" + route)
                assert status == 200 and isinstance(content, list)
        finally:
            stop(process, log)
        process, log, base = start(root, "Production")
        try:
            assert request(base, "/api/resume")[0] == 200
            assert request(base, "/api/technologies")[0] == 200
            assert request(base, "/api/admin/experience")[0] == 404
        finally:
            stop(process, log)
    print("PASS: resume aggregation, exact dates and overlaps, approximate claims, technology relationships, privacy allowlist, draft filtering, live content updates, and legacy API compatibility.")


if __name__ == "__main__":
    main()

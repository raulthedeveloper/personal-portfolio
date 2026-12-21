"""Run after dotnet build. Uses temporary content and isolated local API processes."""
import copy
import json
import os
from pathlib import Path
import socket
import shutil
import subprocess
import tempfile
import time
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[1]
DLL = ROOT / "bin/Debug/net10.0/Portfolio.APi.dll"


def request(base, path, method="GET", payload=None):
    body = json.dumps(payload).encode() if payload is not None else None
    req = Request(base + path, data=body, method=method, headers={"Content-Type": "application/json"})
    try:
        with urlopen(req, timeout=5) as response:
            data = response.read()
            return response.status, json.loads(data) if data else None
    except HTTPError as error:
        data = error.read()
        return error.code, json.loads(data) if data else None


def start(root, environment):
    with socket.socket() as listener:
        listener.bind(("127.0.0.1", 0))
        port = listener.getsockname()[1]
    base = f"http://127.0.0.1:{port}"
    env = dict(os.environ, ASPNETCORE_ENVIRONMENT=environment,
               DOTNET_ENVIRONMENT=environment, OpenBrowserOnStart="false")
    log = (root / "server.log").open("w")
    process = subprocess.Popen(["dotnet", str(DLL), "--urls", base, "--contentRoot", str(root)],
                               cwd=ROOT, env=env, stdout=log, stderr=subprocess.STDOUT)
    for _ in range(100):
        try:
            request(base, "/api/experience")
            return process, log, base
        except URLError:
            if process.poll() is not None:
                log.close()
                raise RuntimeError((root / "server.log").read_text())
            time.sleep(0.1)
    stop(process, log)
    raise RuntimeError("API startup timed out")


def stop(process, log):
    process.terminate()
    try:
        process.wait(timeout=5)
    except subprocess.TimeoutExpired:
        process.kill()
        process.wait()
    log.close()


def main():
    with tempfile.TemporaryDirectory(prefix="portfolio-experience-test-") as temporary:
        root = Path(temporary)
        (root / "Content").mkdir()
        (root / "Content/experience.json").write_text("[]")
        shutil.copy2(ROOT / "Content/technologies.json", root / "Content/technologies.json")
        process, log, base = start(root, "Development")
        sample = {
            "title": "Test Engineer", "company": "Test Company", "startDate": "2024-01",
            "endDate": None, "current": True, "datesConfirmed": True,
            "description": "Contract test record", "technologies": ["C#", "React"],
            "responsibilities": ["Build APIs"], "achievements": ["Tested persistence"], "status": "draft",
        }
        try:
            assert request(base, "/api/experience") == (200, [])
            status, created = request(base, "/api/admin/experience", "POST", sample)
            assert status == 201
            identity = created["id"]
            assert created["details"] == dict(sample, location="", technologyIds=["csharp", "react"])
            assert request(base, "/api/experience") == (200, []), "Draft leaked publicly"
            assert len(request(base, "/api/admin/experience")[1]) == 1
            published = dict(sample, status="published")
            assert request(base, f"/api/admin/experience/{identity}", "PUT", published)[0] == 200
            assert request(base, "/api/experience")[1][0]["details"]["status"] == "published"
            for change in [
                {"title": " "}, {"status": "invalid"}, {"startDate": "2024-13"},
                {"current": False, "endDate": None}, {"current": False, "endDate": "2023-12"},
                {"technologies": [""]}, {"responsibilities": None}, {"technologyIds": ["does-not-exist"]},
            ]:
                invalid = copy.deepcopy(sample)
                invalid.update(change)
                assert request(base, "/api/admin/experience", "POST", invalid)[0] == 400, change
            assert request(base, "/api/admin/experience/999999", "PUT", sample)[0] == 404
            assert request(base, "/api/admin/experience/999999", "DELETE")[0] == 404
        finally:
            stop(process, log)
        process, log, base = start(root, "Production")
        try:
            assert request(base, "/api/experience")[1][0]["id"] == identity, "Data lost after restart"
            assert request(base, "/api/admin/experience")[0] == 404
            assert request(base, "/api/admin/experience", "POST", sample)[0] == 404
            assert request(base, f"/api/admin/experience/{identity}", "PUT", sample)[0] == 404
            assert request(base, f"/api/admin/experience/{identity}", "DELETE")[0] == 404
        finally:
            stop(process, log)
        process, log, base = start(root, "Development")
        try:
            assert request(base, f"/api/admin/experience/{identity}", "DELETE")[0] == 204
            assert request(base, "/api/experience") == (200, [])
            assert json.loads((root / "Content/experience.json").read_text()) == []
        finally:
            stop(process, log)
    print("PASS: create/update/delete, draft isolation, date and field validation, restart persistence, production write restrictions.")


if __name__ == "__main__":
    main()

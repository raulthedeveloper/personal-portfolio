"""Run importer integration tests in a disposable PostgreSQL container, never the app DB."""
import argparse
import os
from pathlib import Path
import secrets
import subprocess
import time
import uuid


ROOT = Path(__file__).resolve().parents[1]
PROJECT = ROOT / "tests/Portfolio.Api.ImportTests/Portfolio.Api.ImportTests.csproj"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--no-build", action="store_true", help="Use an already-built test harness")
    args = parser.parse_args()
    if not args.no_build:
        subprocess.run(["dotnet", "build", str(PROJECT)], cwd=ROOT, check=True)

    image = subprocess.run(["docker", "image", "inspect", "postgres:17"], capture_output=True)
    if image.returncode:
        raise SystemExit("PostgreSQL 17 image is required. Make it available locally before running tests.")

    suffix = uuid.uuid4().hex[:12]
    container = "portfolio-import-tests-" + suffix
    database = "portfolio_import_test_" + suffix
    password = secrets.token_urlsafe(32)
    environment = dict(os.environ, POSTGRES_PASSWORD=password, POSTGRES_DB=database)
    started = False
    try:
        result = subprocess.run([
            "docker", "run", "--detach", "--rm", "--pull=never", "--name", container,
            "--publish", "127.0.0.1::5432", "--tmpfs", "/var/lib/postgresql/data",
            "--env", "POSTGRES_PASSWORD", "--env", "POSTGRES_DB", "postgres:17",
        ], env=environment, capture_output=True, text=True)
        if result.returncode:
            raise SystemExit("Unable to start the disposable test container. Application containers were not changed.")
        started = True
        for _ in range(100):
            ready = subprocess.run(["docker", "exec", container, "pg_isready", "--quiet", "--host", "127.0.0.1", "-U", "postgres"], capture_output=True)
            if ready.returncode == 0:
                break
            time.sleep(0.2)
        else:
            raise SystemExit("Disposable PostgreSQL startup timed out.")

        mapping = subprocess.check_output(["docker", "port", container, "5432/tcp"], text=True).strip()
        port = mapping.rsplit(":", 1)[1]
        connection = f"Host=127.0.0.1;Port={port};Database={database};Username=postgres;Password={password};Pooling=false"
        environment["IMPORT_TEST_CONNECTION_STRING"] = connection
        print("Running against disposable PostgreSQL on loopback; no persistent volume is attached.", flush=True)
        tests = subprocess.run(["dotnet", "run", "--no-build", "--project", str(PROJECT)],
                               cwd=ROOT, env=environment, capture_output=True, text=True, timeout=180)
        # Never emit even the temporary test connection or password in failure diagnostics.
        for output in [tests.stdout, tests.stderr]:
            if output:
                print(output.replace(connection, "[REDACTED CONNECTION]").replace(password, "[REDACTED PASSWORD]"), end="")
        if tests.returncode:
            raise SystemExit(tests.returncode)
    finally:
        if started:
            subprocess.run(["docker", "rm", "--force", container], capture_output=True)
            print("Removed the disposable test container; application containers and volumes were untouched.")


if __name__ == "__main__":
    main()

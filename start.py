import subprocess
import sys
import os
import time


def _backend():
    print("[server] Starting FastAPI on :8000 ...")
    return subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "server.app:app", "--host", "0.0.0.0", "--port", "8000"],
        cwd=os.path.dirname(__file__),
        shell=True,
    )


def _frontend():
    print("[client] Starting Vite on :5173 ...")
    npm = "npm.cmd" if os.name == "nt" else "npm"
    return subprocess.Popen(
        [npm, "run", "dev"],
        cwd=os.path.join(os.path.dirname(__file__), "client"),
        shell=True,
    )


if __name__ == "__main__":
    be, fe = None, None
    try:
        be = _backend()
        time.sleep(2)
        fe = _frontend()
        print("\n" + "=" * 44)
        print("  Traveloop is running!")
        print("  UI:  http://localhost:5173/builder")
        print("  API: http://localhost:8000/docs")
        print("=" * 44 + "\n")
        print("Press Ctrl+C to stop.\n")
        be.wait()
        fe.wait()
    except KeyboardInterrupt:
        print("\nShutting down...")
        if be: be.kill()
        if fe: fe.kill()
        sys.exit(0)

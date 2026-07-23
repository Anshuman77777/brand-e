to activate venv : .\.venv\Scripts\Activate.ps1  ,  for mac: source .venv/bin/activate

run app while in venv : uvicorn app.main:app --reload

if no venv exists -> python -m venv .venv

download packages : pip install -r requirements.txt
freeze packages : pip freeze > requirements.txt
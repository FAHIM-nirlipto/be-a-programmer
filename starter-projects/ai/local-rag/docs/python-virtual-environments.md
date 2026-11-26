# Python virtual environments

A virtual environment is an isolated folder that holds its own Python interpreter link and
its own installed packages. Without one, every project on your computer shares the same
global site-packages folder, and two projects that need different versions of the same
library will break each other.

## Creating and activating

Create an environment with the built-in `venv` module:

    python -m venv .venv

Activate it on Windows with `.venv\Scripts\activate` and on macOS or Linux with
`source .venv/bin/activate`. While it is active, `pip install` puts packages inside `.venv`
instead of the global interpreter. Run `deactivate` to leave it.

## Recording dependencies

Use `pip freeze > requirements.txt` to record the exact package versions your project uses.
A teammate can then recreate the same environment with `pip install -r requirements.txt`.
Pinning versions makes builds reproducible: the code that worked on your laptop works the
same way on the build server.

## What not to commit

Never commit the `.venv` folder to Git. It is large, contains paths specific to your machine
and can always be rebuilt from `requirements.txt`. Add `.venv/` to your `.gitignore` file.

## Common mistakes

If a package seems installed but `import` fails, you probably installed it into a different
interpreter. Check with `python -m pip --version`, which prints the interpreter that pip
belongs to. Always prefer `python -m pip` over a bare `pip` command for this reason.

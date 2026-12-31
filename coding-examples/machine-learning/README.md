# machine-learning - NumPy, pandas and a first analysis

Two Jupyter notebooks for beginners. A notebook mixes text, code and results on one page.

## Run

```bash
cd coding-examples/machine-learning
python -m venv .venv
# Windows: .venv\Scripts\activate      Linux/macOS: source .venv/bin/activate
python -m pip install -r requirements.txt
jupyter notebook
```

The browser opens a file list. Click a notebook, then choose **Run > Run All Cells**. Stop Jupyter with
`Ctrl+C` in the terminal. The install needs internet once; after that everything works offline.

Expected: both notebooks run to the end without an error. In notebook 1 every check prints `not solved yet`
until you solve its exercise.

Run a notebook without a browser (it prints an error and stops if a cell fails):

```bash
jupyter nbconvert --to notebook --execute 02-data-analysis.ipynb --output-dir .venv/check
```

## Files

| File | What it teaches |
|---|---|
| `01-numpy-pandas-exercises.ipynb` | Arrays, masks, `axis`, broadcasting, `loc`, missing values, `groupby`, `merge`. 8 exercises with checks, solutions at the end |
| `02-data-analysis.ipynb` | A complete analysis: load, clean, explore, plot, model, compare with a baseline, conclude |
| `requirements.txt` | Version ranges, so pip picks versions that fit your Python (3.11 or newer) |

Notebook 2 reads [`datasets/ml/student_performance.csv`](../../datasets/ml/README.md) through a relative path, so
keep the folder structure of the repository.

## Key ideas

- **Work on whole columns**, not on one value at a time in a loop.
- **Compare with a baseline.** A score means little until you know what "always guess the average" gets.
- **Keep a test set aside** and learn everything, even the fill-in values, from the training rows only.
- **Run cells from top to bottom.** If results look strange, use **Kernel > Restart Kernel and Run All Cells**.

## Exercises

1. Solve all 8 exercises in notebook 1 without opening the solutions.
2. In notebook 2, remove `previous_score` from `features`. How much worse does the MAE get?
3. Replace `LinearRegression()` with `RandomForestRegressor(random_state=42)`. Does it beat the simple model?
4. Repeat the analysis with `datasets/ml/house_prices.csv` (target: `price_k`). What must you do with `city`?

Next: [`starter-projects/machine-learning/house-price-prediction`](../../starter-projects/machine-learning/house-price-prediction)
turns a model like this into a tested program with an API.

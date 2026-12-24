---
id: ml-time-series
title: "Time Series Forecasting: Baselines, Seasons and Honest Backtests"
module: ml-time-series
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [ml-dimensionality-reduction]
objectives:
  - Describe a time series as trend, seasonality and noise, and explain why the order of the rows matters.
  - Build the naive and seasonal naive baselines and beat them with a simple growth-adjusted forecast.
  - Measure a forecast with a rolling-origin backtest that never sees the future.
  - Turn a series into lag features for a normal regression model without leaking tomorrow into today.
challenges: [ml-time-series-ch-seasonal-naive, ml-time-series-ch-peeking-average]
projects: []
quiz:
  - type: choice
    question: Why is a random train/test split wrong for a forecasting problem?
    options:
      - "Random splits are slower"
      - "Random splits remove the seasonality"
      - "Time series have too few rows to split"
      - "The model could train on days that come after the test days, which will never be possible in real use"
    answer: 3
    explanation: On the day you forecast, the future does not exist yet. A test that lets the model learn from later days measures something you cannot repeat.
  - type: output
    question: A seasonal naive forecast for the next value. What does this print?
    code: |
      sales = [20, 30, 50, 24, 33]
      season = 3
      print(sales[-season])
    answer: "50"
    explanation: The next position repeats the value from one season earlier, which is the third value from the end.
  - type: choice
    question: A new model has MAE 40 on monthly orders. The seasonal naive forecast has MAE 31. What should you conclude?
    options:
      - "The model is worse than repeating last year, so it is not worth deploying yet"
      - "The model is good, because 40 is a small number"
      - "MAE cannot be compared between models"
      - "The seasonal naive forecast must be overfitting"
    answer: 0
    explanation: An error only means something next to a baseline. A model that loses to one line of code adds cost, not value.
  - type: output
    question: Moving averages of the two values BEFORE each day. What does this print?
    code: |
      s = [10, 20, 30, 40]
      print([sum(s[t - 2:t]) / 2 for t in range(2, 4)])
    answer: "[15.0, 25.0]"
    explanation: The slice s[t - 2:t] stops before t, so day 2 uses 10 and 20 and day 3 uses 20 and 30. The current day is never included.
  - type: choice
    question: Which feature is safe when you forecast tomorrow's patients this evening?
    options:
      - "Tomorrow's average waiting time"
      - "The average of yesterday, today and tomorrow"
      - "The number of patients on the same weekday last week"
      - "The total for the whole month, including the days that are still to come"
    answer: 2
    explanation: Ask of every feature whether its value is known at the moment of the forecast. Only last week's number is.
  - type: choice
    question: A shop's sales jump before Eid every year, but the model with a yearly season of 12 months misses the jump. What is the most likely reason?
    options:
      - "Twelve months is too short for a season"
      - "Eid follows the lunar calendar and moves about 11 days earlier each year, so it does not stay in the same month"
      - "Holidays cannot be forecast"
      - "The shop has too much data"
    answer: 1
    explanation: A fixed season repeats calendar positions. Moving holidays need their own feature, such as "days until Eid".
  - type: choice
    question: Your backtest forecasts 1 day ahead, but the buyers must order stock 14 days ahead. What is the problem?
    options:
      - "None, the error is the same for every horizon"
      - "The backtest should use a random split instead"
      - "A 14-day forecast is usually less accurate, so the backtest promises more than the buyers will get"
      - "Fourteen days is longer than a season, so no forecast is possible"
    answer: 2
    explanation: Error normally grows with the horizon. Backtest exactly the distance the decision needs.
exercise:
  prompt: >
    This backtest reports a perfect MAE of 0.0, which is impossible for a naive forecast. The history given to the
    forecast includes the very day it should predict. Fix the slice so only the past is visible. The honest result
    is `MAE 11.4`.
  language: python
  starter: |
    series = [30, 42, 35, 50, 44, 61]

    errors = []
    for t in range(1, len(series)):
        history = series[:t + 1]
        forecast = history[-1]
        errors.append(abs(series[t] - forecast))
    print("MAE", round(sum(errors) / len(errors), 1))
  expectedOutput: "MAE 11.4"
  hint: A slice stops before its second number. Which slice ends just before position t?
  solution: |
    series = [30, 42, 35, 50, 44, 61]

    errors = []
    for t in range(1, len(series)):
        history = series[:t]
        forecast = history[-1]
        errors.append(abs(series[t] - forecast))
    print("MAE", round(sum(errors) / len(errors), 1))
---

## Why it matters

How much rice should the shop order for next week? How many nurses are needed on Saturday? How much electricity will
the city use at eight in the evening? These questions are about the **future of a number that has a history**. Such a
history is a **time series**. The tools you already know still work, but one thing changes: rows have an order, and
shuffling them destroys the problem. Most forecasting disasters are not caused by a weak model. They come from a test
that peeked at the future and promised an accuracy nobody ever saw again.

## The simple explanation

Look at a series and you can usually name three parts:

* **Trend** - the slow movement up or down over months or years.
* **Seasonality** - a pattern that repeats after a fixed number of steps, for example 7 days or 12 months.
* **Noise** - what is left and cannot be predicted.

Always start with **baselines**, forecasts so simple that they need no training:

| Baseline | Forecast | Good when |
|---|---|---|
| Naive | the last value | the series wanders without a pattern |
| Seasonal naive | the value one season ago | a clear weekly or yearly pattern |
| Moving average | the mean of the last few values | much noise, no season |

Your model must beat the best baseline, or you do not need the model.

To compare them, use a **rolling-origin backtest**. Stand at some day in the past, hide everything after it, forecast,
write down the error, move one step forward and repeat. The average of the absolute errors is the familiar **MAE**, in
the unit of the series. The number of steps you look ahead is the **horizon**.

To use a normal regression model, turn the series into a table. Each row is one moment, `y` is its value, and the
features are **lags** (the value 1 step ago, 12 steps ago) and averages of the past. The one unbreakable rule: every
feature must already be known when the forecast is made.

## Real-world analogy

A tea stall owner decides each evening how much milk to buy for tomorrow. On the first day he buys the same as today:
naive. Soon he learns that Fridays are quiet, so for a Friday he looks at last Friday: seasonal naive. When a new
office opens next door, he takes last Friday and adds a bit: season plus trend. And he can only judge himself fairly if
he writes the number down **the evening before**. If he fills in his notebook after closing time, he will always look
brilliant.

## Visual explanation

```text
 rolling-origin backtest (each line is one test)

 time ------------------------------------------------------>
 [ history the model may see          ] [t]  .   .   .      error 1
 [ history the model may see              ] [t]  .   .      error 2
 [ history the model may see                  ] [t]  .      error 3
                                             ^
                                             hidden until the forecast is written down

 random split (wrong)
 train  test  train  train  test  train  train      <- trains on days AFTER the test day
```

## Code example

Three forecasts for a small online shop, compared on the 12 months of 2024. The numbers are invented.

```python
# monthly orders of a small online shop, January 2022 - December 2024
orders = [200, 188, 236, 255, 247, 204, 226, 211, 243, 262, 318, 384,
          231, 226, 262, 309, 279, 252, 254, 257, 273, 331, 352, 446,
          281, 251, 322, 341, 334, 278, 311, 283, 338, 356, 431, 508]
SEASON = 12

def naive(history):
    return history[-1]                                     # same as last month

def seasonal_naive(history):
    return history[-SEASON]                                # same month last year

def seasonal_growth(history):
    this_year = sum(history[-SEASON:])                     # last 12 months
    year_before = sum(history[-2 * SEASON:-SEASON])        # the 12 before them
    return history[-SEASON] * this_year / year_before      # last year's month x yearly growth

def backtest(series, model, start):
    errors = []
    for t in range(start, len(series)):
        forecast = model(series[:t])                       # only the past is visible
        errors.append(abs(series[t] - forecast))
    return sum(errors) / len(errors)

for model in (naive, seasonal_naive, seasonal_growth):
    print(f"{model.__name__:<16} MAE {backtest(orders, model, start=24):6.1f}")

print("January 2025 forecast:", round(seasonal_growth(orders)))
```

The same idea with lag features and scikit-learn (run locally, `pip install "scikit-learn>=1.5" "pandas>=2.2"`):

```python norun
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import TimeSeriesSplit

orders = [200, 188, 236, 255, 247, 204, 226, 211, 243, 262, 318, 384,
          231, 226, 262, 309, 279, 252, 254, 257, 273, 331, 352, 446,
          281, 251, 322, 341, 334, 278, 311, 283, 338, 356, 431, 508]
s = pd.Series(orders, index=pd.date_range("2022-01-01", periods=36, freq="MS"), name="orders")

df = pd.DataFrame({
    "orders": s,
    "lag_1": s.shift(1),                         # last month
    "lag_12": s.shift(12),                       # same month last year
    "mean_3": s.shift(1).rolling(3).mean(),      # shift FIRST, then average the past
}).dropna()
X, y = df[["lag_1", "lag_12", "mean_3"]], df["orders"]

for train, test in TimeSeriesSplit(n_splits=4, test_size=3).split(X):
    model = LinearRegression().fit(X.iloc[train], y.iloc[train])
    mae = mean_absolute_error(y.iloc[test], model.predict(X.iloc[test]))
    print(f"train {len(train):2} months, test {X.index[test[0]]:%b %Y} - {X.index[test[-1]]:%b %Y}: MAE {mae:.1f}")
```

## Step-by-step walkthrough

1. The list runs from January 2022 to December 2024. Two patterns are visible: every December is high, and every year
   is higher than the one before.
2. `naive` prints MAE `52.8`. It always arrives one month late: it expects a December crowd in January.
3. `seasonal_naive` prints `46.8`. It knows about December but not about growth, so it is too low every month.
4. `seasonal_growth` compares the last 12 months with the 12 before them and multiplies. Its MAE is `17.7`, far below
   both baselines. No machine learning was needed.
5. `series[:t]` is the most important code in the lesson. The slice stops **before** `t`, so a model cannot see the
   value it is asked for.
6. `start=24` leaves two full years of history, because `seasonal_growth` needs 24 values.
7. The forecast for January 2025 is `326`: 281 orders last January, times a yearly growth of about 1.16.
8. In the pandas version, `shift(1)` moves the values down one row, so each month sees only earlier ones. `dropna`
   removes the first year, which has no `lag_12`.
9. `TimeSeriesSplit` always tests on months after the training months. When we ran it, the four MAEs were between 14.4
   and 17.9: about as good as our one-line formula, not better. That is a useful finding, too.

## Another worked example

How much does peeking help, and how fast does an honest forecast get worse? This example measures both on the daily
price of onions.

```python
# onion price in taka per kg, one value per day
prices = [62, 63, 65, 64, 66, 69, 71, 70, 72, 75, 78, 77, 79, 82, 81,
          84, 88, 90, 89, 87, 85, 86, 83, 80, 81, 78, 76, 74, 75, 72]

def mae(pairs):
    return sum(abs(actual - forecast) for actual, forecast in pairs) / len(pairs)

test_days = range(15, 29)

# a "model" that peeks: the average of yesterday and TOMORROW
peeking = [(prices[t], (prices[t - 1] + prices[t + 1]) / 2) for t in test_days]
print(f"peeking at tomorrow  MAE {mae(peeking):.2f}")

# the honest baseline, asked to look 1, 3 and 7 days ahead
for horizon in (1, 3, 7):
    honest = [(prices[t], prices[t - horizon]) for t in test_days]
    print(f"honest, {horizon} day(s) ahead  MAE {mae(honest):.2f}")
```

What is new here:

* The peeking version prints MAE `1.07`, half of the honest `2.14`. It looks like a great model, but nobody has
  tomorrow's price today. A random split lets a real model do the same thing quietly.
* The honest error grows with the **horizon**: `2.14` for one day, `4.79` for three and `9.07` for seven. A report that
  says only "MAE 2.14" misleads a trader who buys a week ahead.
* All versions are tested on the same 14 days. Comparing models on different days would be unfair.
* Prices like these have no fixed season, so the naive forecast is the baseline to beat.

## Common mistakes

* **Shuffling before splitting.** Always train on the past and test on the future.
* **A rolling average that includes today.** In pandas write `s.shift(1).rolling(3)`, not `s.rolling(3)`.
* **Using features you will not have.** Tomorrow's real temperature is unknown today; only the weather *forecast* is.
* **Reporting one number without a baseline or a horizon.** "MAE 17.7, one month ahead, seasonal naive 46.8" is a
  complete sentence.
* **Expecting a fixed season for moving holidays.** Eid shifts about 11 days earlier each year. Add a feature for it.
* **Reading zero sales as zero demand.** If the shelf was empty, the number shows your stock, not your customers.
* **Hoping trees will continue a trend.** A tree model cannot predict above the values it was trained on. Predict the
  change or the ratio to last year instead.
* **Testing on one lucky month.** Roll the origin over many starting points, including a holiday period.

## Try it yourself

1. **A fourth model.** Write `mean_3(history)` that returns the mean of the last three months and backtest it with
   `start=24`.
   *Expected:* MAE `59.2`, worse than the naive forecast, because it lags even further behind.
2. **A shorter test.** Run the first three models with `start=30`.
   *Expected:* `47.7`, `52.3` and `20.4`. The two baselines swap places, so one short test period can mislead.
3. **Two weeks ahead.** Add the horizon 14 to the onion example.
   *Expected:* MAE `12.71`.

When a forecast looks surprisingly good, check every slice and every `shift` before you celebrate.

## Mini assignment

Keep a daily number for four weeks, or invent a realistic one: steps, bus waiting time, messages received. Backtest the
naive, the weekly seasonal naive and a 7-day moving average over the last two weeks. Print one table with the MAE of each
for horizon 1 and horizon 7. Then write three sentences for a friend who must decide something with this forecast: which
method you would use, how wrong it typically is, and one event it cannot know about.

## Summary

* A series is trend, seasonality and noise; its order carries the information.
* Naive and seasonal naive forecasts are the bar every model must clear.
* A rolling-origin backtest hides the future and uses the horizon the decision needs.
* Lag features let you use ordinary models, as long as each value was known at forecast time.
* Next: predicting what one particular person will like - **recommender systems**.

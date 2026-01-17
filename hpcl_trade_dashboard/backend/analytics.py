import pandas as pd
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

def load_product_data():
    path = os.path.join(BASE_DIR, "data", "trade_master.csv")
    return pd.read_csv(path)

def load_port_data():
    data = [
        ("2019-20","Mumbai","FUEL OIL","IMPORT",12000,300000),
        ("2019-20","Chennai","FUEL OIL","IMPORT",9000,220000),
        ("2019-20","Kandla","FUEL OIL","IMPORT",7000,180000),
        ("2019-20","Vizag","FUEL OIL","EXPORT",6000,150000),
        ("2019-20","Kochi","FUEL OIL","EXPORT",5000,120000),
        ("2019-20","Paradip","FUEL OIL","IMPORT",8000,200000),

        ("2020-21","Mumbai","FUEL OIL","IMPORT",15000,350000),
        ("2020-21","Chennai","FUEL OIL","IMPORT",11000,250000),
        ("2020-21","Kandla","FUEL OIL","IMPORT",8000,200000),
        ("2020-21","Vizag","FUEL OIL","EXPORT",7000,160000),
        ("2020-21","Kochi","FUEL OIL","EXPORT",6500,140000),
        ("2020-21","Paradip","FUEL OIL","IMPORT",9000,210000),
    ]

    return pd.DataFrame(
        data,
        columns=["year","port","product","trade_type","value","quantity"]
    )
import pandas as pd

def calculate_opportunity_scores(df):
    results = []

    grouped = df.groupby(["product", "trade_type"])

    for (product, trade_type), g in grouped:
        g = g.sort_values("year")

        if len(g) < 2:
            continue

        # Growth %
        start = g.iloc[0]["value"]
        end = g.iloc[-1]["value"]
        growth = ((end - start) / max(start, 1)) * 100

        # Cost proxy (lower is better)
        avg_unit_cost = (g["value"] / g["quantity"].replace(0, 1)).mean()

        # Normalize score
        score = (
            0.5 * min(max(growth, -50), 100) +
            0.5 * (1 / avg_unit_cost) * 100000
        )

        score = round(min(max(score, 0), 100), 1)

        results.append({
            "product": product,
            "trade_type": trade_type,
            "growth": round(growth, 2),
            "avg_unit_cost": round(avg_unit_cost, 4),
            "score": score
        })

    return pd.DataFrame(results)

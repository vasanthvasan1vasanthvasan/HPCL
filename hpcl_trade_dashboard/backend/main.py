from flask import Flask, jsonify, request
from flask_cors import CORS
from analytics import load_product_data, load_port_data

app = Flask(__name__)
CORS(app)

# -----------------------------
# LOAD DATA
# -----------------------------
df_products = load_product_data()
df_ports = load_port_data()

# -----------------------------
# PRODUCT APIs
# -----------------------------
@app.route("/api/products")
def products():
    return jsonify(sorted(df_products["product"].unique().tolist()))

@app.route("/api/yearwise")
def yearwise():
    product = request.args.get("product")
    trade_type = request.args.get("trade_type")
    metric = request.args.get("metric")

    df = df_products[
        (df_products["product"] == product) &
        (df_products["trade_type"] == trade_type)
    ]

    return jsonify({
        "years": df["year"].tolist(),
        "values": df[metric].tolist()
    })

# -----------------------------
# PORT APIs
# -----------------------------
@app.route("/api/ports")
def ports():
    return jsonify(sorted(df_ports["port"].unique().tolist()))

@app.route("/api/port-products")
def port_products():
    port = request.args.get("port")
    products = df_ports[df_ports["port"] == port]["product"].unique().tolist()
    return jsonify(sorted(products))

@app.route("/api/port-yearwise")
def port_yearwise():
    port = request.args.get("port")
    product = request.args.get("product")
    trade_type = request.args.get("trade_type")
    metric = request.args.get("metric")

    df = df_ports[
        (df_ports["port"] == port) &
        (df_ports["product"] == product) &
        (df_ports["trade_type"] == trade_type)
    ]

    return jsonify({
        "years": df["year"].tolist(),
        "values": df[metric].tolist()
    })

# -----------------------------
# COST BENCHMARKING APIs
# -----------------------------
@app.route("/api/cost-ports")
def cost_ports():
    return jsonify(sorted(df_ports["port"].unique().tolist()))

@app.route("/api/cost-products")
def cost_products():
    port = request.args.get("port")
    products = df_ports[df_ports["port"] == port]["product"].unique().tolist()
    return jsonify(sorted(products))

@app.route("/api/cost-breakdown")
def cost_breakdown():
    port = request.args.get("port")
    product = request.args.get("product")
    trade_type = request.args.get("trade_type")

    df = df_ports[
        (df_ports["port"] == port) &
        (df_ports["product"] == product) &
        (df_ports["trade_type"] == trade_type)
    ]

    if df.empty:
        return jsonify({
            "material": 0,
            "freight": 0,
            "duty": 0
        })

    total_value = df["value"].sum()

    material = round(total_value * 0.65, 2)
    freight = round(total_value * 0.25, 2)
    duty = round(total_value * 0.10, 2)

    return jsonify({
        "material": material,
        "freight": freight,
        "duty": duty
    })

# -----------------------------
# 🔥 OPPORTUNITY HEATMAP API (IMPORTANT)
# -----------------------------
@app.route("/api/opportunity-heatmap")
def opportunity_heatmap():
    results = []

    for product in df_products["product"].unique():
        dfp = df_products[df_products["product"] == product]

        for trade_type in ["IMPORT", "EXPORT"]:
            dft = dfp[dfp["trade_type"] == trade_type].sort_values("year")

            if len(dft) < 2:
                continue

            first_val = dft.iloc[0]["value"]
            last_val = dft.iloc[-1]["value"]

            if first_val <= 0:
                continue

            growth = round(((last_val - first_val) / first_val) * 100, 2)

            total_qty = dft["quantity"].sum()
            avg_cost = round(
                dft["value"].sum() / total_qty, 2
            ) if total_qty > 0 else 0

            # 🔥 Opportunity Score (business-friendly formula)
            score = round(
                (growth * 0.6) + (40 / avg_cost if avg_cost > 0 else 0),
                1
            )

            results.append({
                "product": product,
                "trade_type": trade_type,
                "growth": growth,
                "avg_unit_cost": avg_cost,
                "score": score
            })

    return jsonify(results)

# -----------------------------
# RUN SERVER
# -----------------------------
if __name__ == "__main__":
    app.run(debug=True)

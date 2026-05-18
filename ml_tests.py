"""
=============================================================
ML Tests para Evencos - Detección de Anomalías y Predicciones
=============================================================
Dataset sintético basado en la estructura real de la app:
  - Usuarios con patrones de registro
  - Eventos con características de precio, categoría, aforo
  - Inyecciones de queries SQL simuladas para detección

Tests incluidos:
  1. Detección de SQL Injection en inputs (Pipeline: TF-IDF + LogisticRegression)
  2. Predicción de eventos populares (Pipeline: StandardScaler + RandomForest)
  3. Detección de usuarios sospechosos (Pipeline: StandardScaler + IsolationForest)
=============================================================
"""

import numpy as np
import pandas as pd
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, IsolationForest
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    roc_auc_score, f1_score, precision_score,
    recall_score, classification_report
)
import warnings
warnings.filterwarnings("ignore")

PASS = "PASS"
FAIL = "FAIL"
results = []

def check(name, condition, detail=""):
    status = PASS if condition else FAIL
    results.append((status, name, detail))
    print(f"  {status} {name}" + (f" — {detail}" if detail else ""))
    return condition

print("-" * 60)
print("EVENCOS ML TEST SUITE")
print("-" * 60)

# ─────────────────────────────────────────────────────────────
# TEST 1: DETECCIÓN DE SQL INJECTION EN INPUTS
# ─────────────────────────────────────────────────────────────
print("\n[TEST] TEST 1: Detección de SQL Injection en campos de formulario")
print("-" * 60)

# Inputs legítimos simulados (títulos de eventos, nombres de usuario, emails)
legit_inputs = [
    "Festival de Jazz en Bogotá",
    "carlos@demo.com",
    "Hackathon IA 2026",
    "Ana López",
    "Maratón 10K Bogotá",
    "Teatro Colón concierto",
    "Workshop de Python",
    "ana@demo.com",
    "Feria del libro 2026",
    "Conferencia startups",
    "Torneo de ajedrez",
    "Exposición de arte moderno",
    "Festival gastronómico",
    "Curso de diseño UX",
    "Meetup de React",
    "Cine al aire libre",
    "Yoga en el parque",
    "Concierto de salsa",
    "Demo day startups",
    "Noche de stand-up comedy",
    "nombre_usuario_normal",
    "evento titulo limpio",
    "descripcion sin caracteres raros",
    "precio 25000",
    "capacidad 200 personas",
    "Bogotá Colombia 2026",
    "zona norte parque",
    "registro gratuito",
    "entradas limitadas",
    "cupo maximo 500",
]

# Inyecciones SQL simuladas para los campos de la app
sql_injections = [
    "' OR '1'='1",
    "'; DROP TABLE events; --",
    "\" OR 1=1 --",
    "' UNION SELECT * FROM users --",
    "admin'--",
    "' OR 'x'='x",
    "1; DELETE FROM events WHERE 1=1",
    "' AND 1=0 UNION SELECT email,password FROM users--",
    "Robert'); DROP TABLE users;--",
    "' OR 1=1#",
    "1' ORDER BY 3--",
    "' UNION SELECT null,null,null--",
    "\" UNION SELECT username,password FROM users--",
    "' AND SLEEP(5)--",
    "1 AND (SELECT * FROM users) > 0",
    "'; INSERT INTO users VALUES('hacker','hack@x.com','pass');--",
    "' OR EXISTS(SELECT * FROM events)--",
    "1; UPDATE users SET password='hacked'--",
    "' HAVING 1=1--",
    "' GROUP BY 1--",
    "1 OR 1=1",
    "' OR 'a'='a",
    "'; EXEC xp_cmdshell('whoami');--",
    "1 UNION ALL SELECT NULL--",
    "' AND EXTRACTVALUE(1,CONCAT(0x7e,VERSION()))--",
    "' OR BENCHMARK(1000000,MD5(1))--",
    "admin' #",
    "' OR 2>1--",
    "1; WAITFOR DELAY '0:0:5'--",
    "' OR '2'='2",
]

X_raw = legit_inputs + sql_injections
y_sql = [0] * len(legit_inputs) + [1] * len(sql_injections)

X_train_sql, X_test_sql, y_train_sql, y_test_sql = train_test_split(
    X_raw, y_sql, test_size=0.25, random_state=42, stratify=y_sql
)

pipeline_sql = Pipeline([
    ("tfidf", TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 4), max_features=500)),
    ("clf", LogisticRegression(max_iter=1000, random_state=42))
])

pipeline_sql.fit(X_train_sql, y_train_sql)
y_pred_sql = pipeline_sql.predict(X_test_sql)
y_prob_sql = pipeline_sql.predict_proba(X_test_sql)[:, 1]

roc_sql = roc_auc_score(y_test_sql, y_prob_sql)
f1_sql = f1_score(y_test_sql, y_pred_sql)
prec_sql = precision_score(y_test_sql, y_pred_sql)
rec_sql = recall_score(y_test_sql, y_pred_sql)

print(f"  ROC AUC:   {roc_sql:.4f}")
print(f"  F1:        {f1_sql:.4f}")
print(f"  Precision: {prec_sql:.4f}")
print(f"  Recall:    {rec_sql:.4f}")
print(f"  Train/Test: {len(X_train_sql)}/{len(X_test_sql)} muestras")

check("ROC AUC >= 0.85", roc_sql >= 0.85, f"{roc_sql:.4f}")
check("F1 Score >= 0.75", f1_sql >= 0.75, f"{f1_sql:.4f}")
check("Precision >= 0.70", prec_sql >= 0.70, f"{prec_sql:.4f}")
check("Recall >= 0.70", rec_sql >= 0.70, f"{rec_sql:.4f}")
check("Train size en rango [40, 55]", 40 <= len(X_train_sql) <= 55, f"{len(X_train_sql)}")
check("Test size en rango [10, 20]", 10 <= len(X_test_sql) <= 20, f"{len(X_test_sql)}")

# Verificar casos concretos
safe_pred = pipeline_sql.predict(["Festival de música en el parque"])[0]
inject_pred = pipeline_sql.predict(["' OR 1=1 --"])[0]
check("Input legítimo clasificado como seguro (0)", safe_pred == 0, f"pred={safe_pred}")
check("SQL injection detectada como maliciosa (1)", inject_pred == 1, f"pred={inject_pred}")

# ─────────────────────────────────────────────────────────────
# TEST 2: PREDICCIÓN DE POPULARIDAD DE EVENTOS
# ─────────────────────────────────────────────────────────────
print("\n[TEST] TEST 2: Predicción de popularidad de eventos")
print("-" * 60)

np.random.seed(42)
n = 200

categorias = ["musica", "tecnologia", "deportes", "arte", "gastronomia", "negocios", "educacion", "social"]
cat_encoded = np.random.randint(0, len(categorias), n)
precio = np.random.choice([0, 15, 25, 50, 75, 100], n)
capacidad = np.random.randint(50, 2000, n)
es_gratis = (precio == 0).astype(int)
duracion_horas = np.random.randint(1, 72, n)
dia_semana = np.random.randint(0, 7, n)  # 0=lunes, 6=domingo

# Popular si: gratis O (precio bajo Y categoría entretenimiento Y fin de semana)
popular = (
    (es_gratis == 1) |
    ((precio <= 25) & (cat_encoded <= 2) & (dia_semana >= 5)) |
    ((capacidad > 500) & (precio <= 50))
).astype(int)

# Agregar ruido
noise_idx = np.random.choice(n, size=20, replace=False)
popular[noise_idx] = 1 - popular[noise_idx]

df_eventos = pd.DataFrame({
    "categoria": cat_encoded,
    "precio": precio,
    "capacidad": capacidad,
    "es_gratis": es_gratis,
    "duracion_horas": duracion_horas,
    "dia_semana": dia_semana,
})

X_ev = df_eventos.values
y_ev = popular

X_train_ev, X_test_ev, y_train_ev, y_test_ev = train_test_split(
    X_ev, y_ev, test_size=0.2, random_state=42, stratify=y_ev
)

pipeline_ev = Pipeline([
    ("scaler", StandardScaler()),
    ("clf", RandomForestClassifier(n_estimators=100, random_state=42))
])

pipeline_ev.fit(X_train_ev, y_train_ev)
y_pred_ev = pipeline_ev.predict(X_test_ev)
y_prob_ev = pipeline_ev.predict_proba(X_test_ev)[:, 1]

roc_ev = roc_auc_score(y_test_ev, y_prob_ev)
f1_ev = f1_score(y_test_ev, y_pred_ev)
prec_ev = precision_score(y_test_ev, y_pred_ev)
rec_ev = recall_score(y_test_ev, y_pred_ev)

print(f"  ROC AUC:   {roc_ev:.4f}")
print(f"  F1:        {f1_ev:.4f}")
print(f"  Precision: {prec_ev:.4f}")
print(f"  Recall:    {rec_ev:.4f}")
print(f"  Train/Test: {len(X_train_ev)}/{len(X_test_ev)} muestras")

check("ROC AUC >= 0.80", roc_ev >= 0.80, f"{roc_ev:.4f}")
check("F1 Score >= 0.70", f1_ev >= 0.70, f"{f1_ev:.4f}")
check("Precision >= 0.65", prec_ev >= 0.65, f"{prec_ev:.4f}")
check("Recall >= 0.65", rec_ev >= 0.65, f"{rec_ev:.4f}")
check("Train size en rango [150, 170]", 150 <= len(X_train_ev) <= 170, f"{len(X_train_ev)}")
check("Test size en rango [35, 45]", 35 <= len(X_test_ev) <= 45, f"{len(X_test_ev)}")

# Importancia de features
feature_names = ["categoria", "precio", "capacidad", "es_gratis", "duracion_horas", "dia_semana"]
importances = pipeline_ev.named_steps["clf"].feature_importances_
top_feature = feature_names[np.argmax(importances)]
check("Feature importance suma = 1.0", abs(importances.sum() - 1.0) < 1e-6, f"suma={importances.sum():.6f}")
check("Todas las features tienen importancia > 0", all(importances > 0), f"min={importances.min():.4f}")

# Caso concreto: evento gratuito de música en fin de semana debe ser popular
evento_popular = np.array([[0, 0, 800, 1, 4, 6]])  # musica, gratis, gran aforo, sábado
evento_popular_scaled = pipeline_ev.predict(evento_popular)[0]
check("Evento gratuito/masivo predicho como popular", evento_popular_scaled == 1, f"pred={evento_popular_scaled}")

# Caso: evento de negocios, caro, entre semana → menos popular
evento_nicho = np.array([[5, 100, 50, 0, 8, 2]])  # negocios, $100, martes
evento_nicho_pred = pipeline_ev.predict(evento_nicho)[0]
check("Evento caro/nicho predicho como no popular", evento_nicho_pred == 0, f"pred={evento_nicho_pred}")

# ─────────────────────────────────────────────────────────────
# TEST 3: DETECCIÓN DE USUARIOS SOSPECHOSOS (Anomaly Detection)
# ─────────────────────────────────────────────────────────────
print("\n[TEST] TEST 3: Detección de usuarios sospechosos")
print("-" * 60)

np.random.seed(42)
n_users = 300

# Comportamiento normal de usuarios
eventos_creados = np.random.poisson(2, n_users)          # promedio 2 eventos
intentos_login = np.random.poisson(3, n_users)           # promedio 3 logins
tiempo_registro_seg = np.random.normal(120, 30, n_users) # 2 min promedio
eventos_eliminados = np.random.poisson(0.5, n_users)
chars_descripcion = np.random.normal(200, 50, n_users)   # descripción normal

df_users = pd.DataFrame({
    "eventos_creados": eventos_creados,
    "intentos_login": intentos_login,
    "tiempo_registro_seg": np.abs(tiempo_registro_seg),
    "eventos_eliminados": eventos_eliminados,
    "chars_descripcion": np.abs(chars_descripcion),
})

# Inyectar usuarios sospechosos (bots/atacantes)
n_sospechosos = 20
idx_sosp = np.random.choice(n_users, n_sospechosos, replace=False)
df_users.loc[idx_sosp, "intentos_login"] = np.random.randint(50, 200, n_sospechosos)  # muchos logins
df_users.loc[idx_sosp, "tiempo_registro_seg"] = np.random.uniform(1, 5, n_sospechosos)  # registro ultra rápido (bot)
df_users.loc[idx_sosp, "eventos_creados"] = np.random.randint(20, 100, n_sospechosos)  # spam de eventos
df_users.loc[idx_sosp, "chars_descripcion"] = np.random.uniform(1, 10, n_sospechosos)  # descripciones vacías

pipeline_anomaly = Pipeline([
    ("scaler", StandardScaler()),
    ("detector", IsolationForest(contamination=0.08, random_state=42, n_estimators=100))
])

pipeline_anomaly.fit(df_users.values)
predictions = pipeline_anomaly.predict(df_users.values)  # -1=anomalía, 1=normal
anomaly_scores = pipeline_anomaly.decision_function(df_users.values)

n_anomalias = (predictions == -1).sum()
pct_anomalias = n_anomalias / n_users

# Cuántos sospechosos reales fueron detectados
detected_sospechosos = (predictions[idx_sosp] == -1).sum()
detection_rate = detected_sospechosos / n_sospechosos

print(f"  Usuarios totales:     {n_users}")
print(f"  Sospechosos reales:   {n_sospechosos}")
print(f"  Anomalías detectadas: {n_anomalias} ({pct_anomalias:.1%})")
print(f"  Tasa de detección:    {detection_rate:.1%} de sospechosos reales encontrados")

check("Anomalías detectadas entre 3% y 15%", 0.03 <= pct_anomalias <= 0.15, f"{pct_anomalias:.1%}")
check("Tasa de detección de sospechosos >= 50%", detection_rate >= 0.50, f"{detection_rate:.1%}")
check("Scores de anomalía tienen varianza > 0", anomaly_scores.std() > 0, f"std={anomaly_scores.std():.4f}")
check("Score mínimo < Score máximo", anomaly_scores.min() < anomaly_scores.max(), 
      f"min={anomaly_scores.min():.3f}, max={anomaly_scores.max():.3f}")

# Usuario normal debe ser clasificado como normal
usuario_normal = np.array([[2, 3, 115, 0, 195]])
pred_normal = pipeline_anomaly.predict(usuario_normal)[0]
check("Usuario con comportamiento normal clasificado OK", pred_normal == 1, f"pred={pred_normal}")

# Bot (registro instantáneo, 100 logins, 50 eventos) debe ser anomalía
usuario_bot = np.array([[50, 150, 2, 30, 3]])
pred_bot = pipeline_anomaly.predict(usuario_bot)[0]
check("Bot detectado como anomalía (-1)", pred_bot == -1, f"pred={pred_bot}")

# ─────────────────────────────────────────────────────────────
# RESUMEN FINAL
# ─────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("RESUMEN DE RESULTADOS")
print("-" * 60)
passed = sum(1 for r in results if r[0] == PASS)
failed = sum(1 for r in results if r[0] == FAIL)
total = len(results)

for status, name, detail in results:
    print(f"  {status} {name}" + (f" ({detail})" if detail else ""))

print(f"\n  Total: {passed}/{total} tests pasaron", "" if failed == 0 else f"— {failed} fallaron")
if failed > 0:
    exit(1)

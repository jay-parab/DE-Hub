# CONTENT_INVENTORY.md: Databricks Certified Data Engineer Associate

Source of truth for course coverage. Update after every content batch, then run `npm run validate`.

**Exam guide used:** Exam published May 4, 2026; guide updated August 6, 2026. 45 scored multiple-choice questions, 90 minutes. Official page: https://www.databricks.com/learn/certification/data-engineer-associate
Re-check the guide about two weeks before the real exam date (Databricks asks candidates to do this).

**Coverage now:** 34 of 34 planned lessons written · 33 of 33 objectives covered (all 7 sections = 100% of exam weight) · 170 questions · 168 flashcards.
Status key: ✅ written, 🚧 planned (not written yet).

## Section 1: Databricks Intelligence Platform (6%)
| Obj | What the candidate must do (paraphrased) | Lesson | Status |
|---|---|---|---|
| 1.1 | Explain platform core parts: architecture, Delta Lake, Unity Catalog | dbx.m01.l01 | ✅ |
| 1.2 | Choose compute for a workload (characteristics, limits, cost model) | dbx.m01.l02 | ✅ |

## Section 2: Data Ingestion and Loading (21%)
| Obj | What the candidate must do (paraphrased) | Lesson | Status |
|---|---|---|---|
| 2.1 | Describe batch, streaming, incremental loading; import from local files and Lakeflow Connect connectors | dbx.m02.l01, dbx.m02.l05 | ✅ |
| 2.2 | Use COPY INTO to incrementally load files into Unity Catalog tables | dbx.m02.l02 | ✅ |
| 2.3 | Use Auto Loader with schema enforcement/evolution (directory listing, file notification) | dbx.m02.l03, dbx.m02.l04 | ✅ |
| 2.4 | Configure Lakeflow Connect to ingest from enterprise sources | dbx.m02.l05 | ✅ |
| 2.5 | Use JDBC/ODBC or REST clients in notebooks, orchestrated by Lakeflow Jobs | dbx.m02.l06 | ✅ |
| 2.6 | Pick among Auto Loader, Lakeflow Connect, partner connectors etc. by volume, frequency, data type, governance | dbx.m02.l07 | ✅ |
| 2.7 | Ingest semi-structured/unstructured data (JSON, nested) into Delta tables | dbx.m02.l08 | ✅ |

## Section 3: Data Transformation and Modeling (22%)
| Obj | What the candidate must do (paraphrased) | Lesson | Status |
|---|---|---|---|
| 3.1 | Clean bronze data with PySpark/SQL (nulls, types) and write silver tables | dbx.m03.l01 | ✅ |
| 3.2 | Combine DataFrames: inner, left, broadcast, cross joins, multi-key joins, unions | dbx.m03.l02 | ✅ |
| 3.3 | Reshape data: add/drop/split/rename/filter columns, explode arrays | dbx.m03.l03 | ✅ |
| 3.4 | Deduplicate; aggregations (count, approx count distinct, summary stats) | dbx.m03.l04 | ✅ |
| 3.5 | Basic Spark tuning (shuffle partitions, parallelism, memory, auto-broadcast threshold) | dbx.m03.l05 | ✅ |
| 3.6 | Build gold objects: materialized views, views, streaming tables, tables | dbx.m03.l06 | ✅ |
| 3.7 | Apply data quality checks and validation rules for silver/gold | dbx.m03.l07 | ✅ |

## Section 4: Working with Lakeflow Jobs (16%)
| Obj | What the candidate must do (paraphrased) | Lesson | Status |
|---|---|---|---|
| 4.1 | Control flow: retries, branching, looping | dbx.m04.l01 | ✅ |
| 4.2 | Configure notebook/SQL/dashboard/pipeline tasks and dependencies in the DAG | dbx.m04.l02 | ✅ |
| 4.3 | Schedules and triggers: scheduled, file arrival, table update | dbx.m04.l03 | ✅ |
| 4.4 | Choose time-based vs data-driven triggers | dbx.m04.l04 | ✅ |

## Section 5: Implementing CI/CD (10%)
| Obj | What the candidate must do (paraphrased) | Lesson | Status |
|---|---|---|---|
| 5.1 | Git folders workflows: branch, switch, commit, push, pull request | dbx.m05.l01 | ✅ |
| 5.2 | Environment settings with Declarative Automation Bundles variables/overrides | dbx.m05.l02 | ✅ |
| 5.3 | Deploy bundles to promote jobs, pipelines and assets across environments | dbx.m05.l03 | ✅ |
| 5.4 | Use the Databricks CLI to validate, deploy, manage bundles in automation | dbx.m05.l04 | ✅ |

## Section 6: Troubleshooting, Monitoring and Optimization (10%)
| Obj | What the candidate must do (paraphrased) | Lesson | Status |
|---|---|---|---|
| 6.1 | Spot performance trends vs baselines in job run history | dbx.m06.l01 | ✅ |
| 6.2 | Monitor pipeline health in the Lakeflow Jobs UI | dbx.m06.l02 | ✅ |
| 6.3 | Find bottlenecks (skew, shuffle, spill) from Spark UI stage metrics | dbx.m06.l03 | ✅ |
| 6.4 | Explain Liquid Clustering and predictive optimization | dbx.m06.l04 | ✅ |
| 6.5 | Diagnose cluster startup failures, library conflicts, out-of-memory errors | dbx.m06.l05 | ✅ |

## Section 7: Governance and Security (15%)
| Obj | What the candidate must do (paraphrased) | Lesson | Status |
|---|---|---|---|
| 7.1 | Managed vs external UC tables: create, modify, delete, convert | dbx.m07.l01 | ✅ |
| 7.2 | Access control with GRANT, REVOKE, DENY at the right hierarchy level | dbx.m07.l02 | ✅ |
| 7.3 | Column masking and row-level security | dbx.m07.l03 | ✅ |
| 7.4 | Unity Catalog ABAC policies | dbx.m07.l04 | ✅ |

## Planned batches (about 4 lessons each, with 3-5 questions and 3-6 flashcards per lesson)
1. ✅ Batch 1: m01.l01, m01.l02
2. ✅ Batch 2: m02.l01 to m02.l04 (ingestion basics, COPY INTO, Auto Loader)
3. ✅ Batch 3: m02.l05 to m02.l08
4. ✅ Batch 4: m03.l01 to m03.l04
5. ✅ Batch 5: m03.l05 to m03.l07
6. ✅ Batch 6: m04.l01 to m04.l04 (Lakeflow Jobs)
7. ✅ Batch 7: m05.l01 to m05.l04 (CI/CD)
8. ✅ Batch 8: m06.l01 to m06.l05 (Troubleshooting; l05 written from general knowledge, re-check against docs)
9. ✅ Batch 9: m07.l01 to m07.l04 (Governance; note: SQL DENY is not supported in Unity Catalog) (governance)

## Notes
- The guide does not list Lakeflow Spark Declarative Pipelines as its own objective, though recommended training covers it and bundles/jobs/gold-layer objectives touch it. Consider one supporting lesson later (would get a new ID in module 3 or 4).
- Terminology changes noted in the guide: Declarative Automation Bundles (formerly Databricks Asset Bundles), Databricks Git folders (formerly Repos).
- Questions are original, written for learning, not exam dumps.

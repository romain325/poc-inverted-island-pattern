from pandasql import sqldf
import pandas as pd

df = pd.read_csv('benchmark.csv')
query = 'select app, count(1) iteration, avg(loadTime_ms), avg(domContentLoaded_ms), avg(firstContentfulPaint_ms), avg(transferSize_kb), avg(resourceCount), avg(jsHeapSize_mb) from df group by app'
print(sqldf(query).to_string(index=False))

#!/usr/bin/env python3
"""引用核对：仓库里写的路径必须真的存在。"""
import io,glob,re,os,sys
bad=[]
for f in glob.glob('docs/**/*.md',recursive=True)+['README.md']:
    t=io.open(f,encoding='utf-8').read()
    for m in re.finditer(r'`?(docs/[一-龥A-Za-z0-9_\-./]+\.md)`?', t):
        if not os.path.exists(m.group(1)): bad.append((f,m.group(1)))
for f,p in sorted(set(bad)): print('断链 %s -> %s' % (f,p))
print('断链 %d 处' % len(set(bad)))
sys.exit(1 if bad else 0)

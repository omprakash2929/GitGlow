'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, ArrowUpDown, Package } from 'lucide-react';
import type { Dependency } from '@/lib/repo-pulse/types';

type SortKey = 'name' | 'version' | 'ecosystem' | 'type';

export default function DependencyTable({ dependencies }: { dependencies: Dependency[] }) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [filterEcosystem, setFilterEcosystem] = useState('all');
  const [page, setPage] = useState(0);
  const pageSize = 20;

  const ecosystems = useMemo(
    () => Array.from(new Set(dependencies.map(d => d.ecosystem))).sort(),
    [dependencies]
  );

  const filtered = useMemo(() => {
    let result = dependencies;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(d => d.name.toLowerCase().includes(q));
    }
    if (filterEcosystem !== 'all') {
      result = result.filter(d => d.ecosystem === filterEcosystem);
    }
    result = [...result].sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];
      const cmp = valA < valB ? -1 : valA > valB ? 1 : 0;
      return sortAsc ? cmp : -cmp;
    });
    return result;
  }, [dependencies, search, filterEcosystem, sortKey, sortAsc]);

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paged = filtered.slice(page * pageSize, (page + 1) * pageSize);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  if (dependencies.length === 0) {
    return (
      <Card className="bg-card text-card-foreground border-border rounded-3xl">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Package className="w-5 h-5" /> Dependencies
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">No dependencies detected in this repository.</p>
        </CardContent>
      </Card>
    );
  }

  const typeBadgeColor: Record<string, string> = {
    direct: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    dev: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    peer: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    optional: 'bg-gray-500/10 text-gray-600 dark:text-gray-400',
    transitive: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
  };

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <Package className="w-5 h-5" /> Dependencies ({dependencies.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input type="text" placeholder="Search dependencies..."
              value={search} onChange={e => { setSearch(e.target.value); setPage(0); }}
              className="w-full pl-9 pr-4 py-2 text-sm bg-muted/30 border border-border rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>
          <select value={filterEcosystem} onChange={e => { setFilterEcosystem(e.target.value); setPage(0); }}
            className="px-3 py-2 text-sm bg-muted/30 border border-border rounded-xl outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
          >
            <option value="all">All ecosystems</option>
            {ecosystems.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                {(['name', 'version', 'ecosystem', 'type'] as SortKey[]).map(key => (
                  <th key={key} className="text-left py-3 px-3 font-medium cursor-pointer hover:text-foreground transition-colors select-none"
                    onClick={() => handleSort(key)}>
                    <span className="inline-flex items-center gap-1 capitalize">{key}<ArrowUpDown className="w-3 h-3 opacity-50" /></span>
                  </th>
                ))}
                <th className="text-left py-3 px-3 font-medium">Source</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((dep, i) => (
                <tr key={`${dep.ecosystem}-${dep.name}-${i}`} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                  <td className="py-3 px-3 font-medium">{dep.name}</td>
                  <td className="py-3 px-3 text-muted-foreground font-mono text-xs">{dep.version}</td>
                  <td className="py-3 px-3 text-muted-foreground">{dep.ecosystem}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${typeBadgeColor[dep.type] || 'bg-muted text-muted-foreground'}`}>{dep.type}</span>
                  </td>
                  <td className="py-3 px-3 text-muted-foreground text-xs">{dep.manifestPath}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <p className="text-sm text-muted-foreground">
              Showing {page * pageSize + 1}–{Math.min((page + 1) * pageSize, filtered.length)} of {filtered.length}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
                className="px-3 py-1.5 text-sm bg-muted/30 border border-border rounded-lg hover:bg-muted/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Previous</button>
              <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}
                className="px-3 py-1.5 text-sm bg-muted/30 border border-border rounded-lg hover:bg-muted/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Next</button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

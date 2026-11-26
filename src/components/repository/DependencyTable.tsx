'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, ArrowUpDown, Package, FileCode, CheckCircle2 } from 'lucide-react';
import type { Dependency } from '@/lib/repository/types';

interface DependencyTableProps {
  dependencies: Dependency[];
}

type SortField = 'name' | 'version' | 'ecosystem' | 'type';

const TYPE_STYLES: Record<string, string> = {
  direct: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  dev: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  peer: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  optional: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
  transitive: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
};

export default function DependencyTable({ dependencies }: DependencyTableProps) {
  const [search, setSearch] = useState('');
  const [selectedEco, setSelectedEco] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(0);
  const pageSize = 15;

  const ecosystems = useMemo(() => {
    return Array.from(new Set(dependencies.map((d) => d.ecosystem))).sort();
  }, [dependencies]);

  const filtered = useMemo(() => {
    let list = dependencies;

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter((d) => d.name.toLowerCase().includes(q) || d.manifestPath.toLowerCase().includes(q));
    }

    if (selectedEco !== 'all') {
      list = list.filter((d) => d.ecosystem === selectedEco);
    }

    if (selectedType !== 'all') {
      list = list.filter((d) => d.type === selectedType);
    }

    return [...list].sort((a, b) => {
      const valA = a[sortField] || '';
      const valB = b[sortField] || '';
      const cmp = valA.localeCompare(valB, undefined, { numeric: true, sensitivity: 'base' });
      return sortAsc ? cmp : -cmp;
    });
  }, [dependencies, search, selectedEco, selectedType, sortField, sortAsc]);

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paged = filtered.slice(page * pageSize, (page + 1) * pageSize);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  if (dependencies.length === 0) {
    return null;
  }

  return (
    <Card className="bg-card text-card-foreground border-border rounded-3xl shadow-xs">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" /> Dependency Inventory
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Search, filter, and inspect verified package manifests
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-muted rounded-full text-muted-foreground w-fit">
            {filtered.length} of {dependencies.length} packages
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search package name..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              className="w-full pl-9 pr-3 py-2 text-sm bg-muted/30 border border-border rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>

          <select
            value={selectedEco}
            onChange={(e) => {
              setSelectedEco(e.target.value);
              setPage(0);
            }}
            className="px-3 py-2 text-sm bg-muted/30 border border-border rounded-xl outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
          >
            <option value="all">All Ecosystems ({dependencies.length})</option>
            {ecosystems.map((eco) => (
              <option key={eco} value={eco}>
                {eco.toUpperCase()}
              </option>
            ))}
          </select>

          <select
            value={selectedType}
            onChange={(e) => {
              setSelectedType(e.target.value);
              setPage(0);
            }}
            className="px-3 py-2 text-sm bg-muted/30 border border-border rounded-xl outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
          >
            <option value="all">All Types</option>
            <option value="direct">Direct</option>
            <option value="dev">Dev</option>
            <option value="transitive">Transitive</option>
            <option value="peer">Peer</option>
            <option value="optional">Optional</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-border/60">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-muted/40 border-b border-border text-muted-foreground text-xs uppercase tracking-wider">
                <th
                  onClick={() => handleSort('name')}
                  className="py-3 px-4 font-semibold cursor-pointer hover:text-foreground transition-colors"
                >
                  <span className="inline-flex items-center gap-1">Package Name <ArrowUpDown className="w-3 h-3 opacity-60" /></span>
                </th>
                <th
                  onClick={() => handleSort('version')}
                  className="py-3 px-4 font-semibold cursor-pointer hover:text-foreground transition-colors"
                >
                  <span className="inline-flex items-center gap-1">Installed Version <ArrowUpDown className="w-3 h-3 opacity-60" /></span>
                </th>
                <th
                  onClick={() => handleSort('ecosystem')}
                  className="py-3 px-4 font-semibold cursor-pointer hover:text-foreground transition-colors"
                >
                  <span className="inline-flex items-center gap-1">Ecosystem <ArrowUpDown className="w-3 h-3 opacity-60" /></span>
                </th>
                <th
                  onClick={() => handleSort('type')}
                  className="py-3 px-4 font-semibold cursor-pointer hover:text-foreground transition-colors"
                >
                  <span className="inline-flex items-center gap-1">Type <ArrowUpDown className="w-3 h-3 opacity-60" /></span>
                </th>
                <th className="py-3 px-4 font-semibold">Manifest Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {paged.length > 0 ? (
                paged.map((dep, idx) => (
                  <tr key={`${dep.ecosystem}-${dep.name}-${idx}`} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4 font-medium text-foreground">
                      <div className="flex items-center gap-2">
                        <span className="truncate max-w-[240px]">{dep.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-foreground/90 font-semibold">
                      {dep.version}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-md text-xs font-mono uppercase bg-muted text-muted-foreground font-semibold">
                        {dep.ecosystem}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-medium border ${TYPE_STYLES[dep.type] || 'bg-muted'}`}>
                        {dep.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-muted-foreground font-mono flex items-center gap-1.5 pt-3.5">
                      <FileCode className="w-3.5 h-3.5 opacity-60" />
                      <span>{dep.manifestPath}</span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground text-sm">
                    No matching packages found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-muted-foreground">
              Page {page + 1} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="px-3 py-1.5 text-xs font-medium bg-muted/40 border border-border rounded-lg hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="px-3 py-1.5 text-xs font-medium bg-muted/40 border border-border rounded-lg hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

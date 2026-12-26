'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Users,
    Zap,
    ArrowLeft,
    RefreshCw,
    Mail,
    Building2,
    Save
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { fetchClients, createPortalClient, uploadClientDocument } from './actions';

// ─── Types ─── //
interface Metrics {
    leadCount: number;
    website: number;
    markedNew: number;
    older: number;
    week: number;
    recentLeads: Array<{
        id: string;
        name: string;
        email: string;
        company: string | null;
        message: string | null;
        status: string;
        score: number | null;
        analysis: string | null;
        draft_reply: string | null;
        created_at: string;
    }>;
}

interface PortalClient {
    id: string;
    email: string | null;
    company_name: string;
    setup_status: string | null;
    created_at: string;
}

function getScoreBadge(score: number | null) {
    return score === null ? null : <Badge variant="outline" className="text-xs text-white/80 border-white/30">AI score {score}</Badge>;
}

// ─── Dashboard ─── //
function Dashboard() {
    const [metrics, setMetrics] = useState<Metrics | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedLead, setSelectedLead] = useState<Metrics['recentLeads'][0] | null>(null);

    // ─── Metrics Fetching ─── //
    const [view, setView] = useState('new');
    const [page, setPage] = useState(0);
    const [problem, setProblem] = useState(false);
    const latest = React.useRef(0);
    const fetchMetrics = React.useCallback(async () => {
        const current = ++latest.current;
        setLoading(true);
        try {
            const res = await fetch(`/api/admin/metrics?page=${page}&view=${view}`, { cache: 'no-store' });
            if (!res.ok) throw new Error('Failed to fetch');

            const data = await res.json();
            if (data.error) throw new Error(data.error);

            if (current !== latest.current) return;
            setProblem(false);
            setMetrics(data);

        } catch {
            if (current !== latest.current) return;
            setProblem(true);
            setMetrics(null);
            setSelectedLead(null);
        }
        setLoading(false);
    }, [page, view]);

    useEffect(() => {
        fetchMetrics();
        const interval = setInterval(fetchMetrics, 30000);
        return () => { latest.current++; clearInterval(interval); };
    }, [fetchMetrics]);

    // ─── Stats Config ─── //
    const filters = [
        ['new', 'Marked new', metrics?.markedNew],
        ['older', 'New for 24h+', metrics?.older],
        ['week', 'Last 7 days', metrics?.week],
        ['website', 'All website', metrics?.website],
    ] as const;
    const [activeTab, setActiveTab] = useState('overview');
    const [clients, setClients] = useState<PortalClient[]>([]);
    const [newClientName, setNewClientName] = useState('');
    const [newClientEmail, setNewClientEmail] = useState('');
    const [newClientTempPassword, setNewClientTempPassword] = useState('');
    const [isCreatingClient, setIsCreatingClient] = useState(false);

    // Document Upload State
    const [selectedClientForUpload, setSelectedClientForUpload] = useState<string>('');
    const [docTitle, setDocTitle] = useState('');
    const [docDesc, setDocDesc] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    // Fetch clients on mount
    useEffect(() => {
        fetchClients().then(setClients).catch(console.error);
    }, []);

    const handleCreateClient = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsCreatingClient(true);
        try {
            await createPortalClient(newClientEmail, newClientName, newClientTempPassword || undefined);
            const updated = await fetchClients();
            setClients(updated);
            setNewClientName('');
            setNewClientEmail('');
            setNewClientTempPassword('');
        } catch (e) {
            console.error(e);
            alert("Failed to create client. Check console.");
        }
        setIsCreatingClient(false);
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file || !selectedClientForUpload) return;
        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('title', docTitle);
            formData.append('description', docDesc);
            formData.append('clientId', selectedClientForUpload);
            await uploadClientDocument(formData);
            alert("Uploaded successfully!");
            setFile(null);
            setDocTitle('');
            setDocDesc('');
        } catch (e) {
            console.error(e);
            alert("Upload failed.");
        }
        setIsUploading(false);
    };

    return (
        <div className="nx-admin min-h-screen bg-charcoal text-white p-4 md:p-8 pt-8">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Link href="/" aria-label="Back to homepage" className="p-3 glass rounded-lg text-white/70 hover:text-gold transition-colors">
                            <ArrowLeft className="w-4 h-4" />
                        </Link>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gold/70">AI Nexus operations</p>
                            <h1 className="mt-1 text-2xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-heading)' }}>
                                Enquiry desk
                            </h1>
                            <p className="mt-1 text-white/70 text-xs">
                                {metrics ? 'Website requests and client documents.' : 'Loading data…'}
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2 items-center">
                        <Button
                            variant="outline"
                            size="sm"
                            className="border-white/10 bg-white/5 text-white/60 hover:bg-white/10 hover:text-gold hover:border-gold/20"
                            onClick={fetchMetrics}
                            disabled={loading}
                        >
                            <RefreshCw className={`w-3.5 h-3.5 mr-2 ${loading ? 'animate-spin' : ''}`} />
                            Refresh
                        </Button>
                        <Badge variant="outline" className="border-emerald/20 text-emerald bg-emerald/5 text-[10px]">{problem ? 'Data unavailable' : loading ? 'Refreshing' : 'Data loaded'}</Badge>


                    </div>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="glass !bg-white/5 border-white/5 mb-8 h-auto p-1">
                        <TabsTrigger value="overview" className="data-[state=active]:!bg-gold data-[state=active]:!text-charcoal !text-white/60 hover:!text-white">
                            Enquiries
                        </TabsTrigger>
                        <TabsTrigger value="clients" className="data-[state=active]:!bg-gold data-[state=active]:!text-charcoal !text-white/60 hover:!text-white">
                            Client files
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-8 outline-none">
                        <div>
                            <h2 className="text-xl font-semibold">Website enquiries</h2>
                            <p className="my-3 text-sm text-white/75">Select a count to filter the list. New is a saved status. Check sent mail before replying.</p>
                            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                                {filters.map(([key,label,value]) => (
                                    <button key={key} aria-pressed={view===key} onClick={()=>{ setPage(0); setView(key); setMetrics(null); setProblem(false); setLoading(true); }} disabled={view===key}
                                        className="rounded-xl border border-white/25 p-4 text-left aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:text-ink">
                                        <span className="block text-sm font-semibold">{label}</span>
                                        <strong className="mt-1 block text-3xl">{value ?? '—'}</strong>
                                    </button>
                                ))}
                            </div>
                            <button aria-pressed={view==='all'} className="mt-2 min-h-11 text-sm text-gold underline" disabled={view==='all'} onClick={()=>{setView('all');setMetrics(null);setPage(0);setProblem(false);setLoading(true);}}>All sources including tests</button>
                        </div>
                        {loading && !metrics && <p role="status">Loading enquiries…</p>}
                        {metrics && !metrics.recentLeads.length && <p role="status">No enquiries in this view.</p>}
                        {problem && <p role="alert">Could not load enquiries. Refresh or sign in again.</p>}
                        {metrics && (metrics.leadCount > 10 || page > 0) && (
                            <nav aria-label="Enquiries" className="flex items-center justify-between gap-3 text-sm text-white">
                                <button disabled={loading || page === 0} onClick={() => setPage(page - 1)}>Newer</button>
                                <span>Page {page + 1}</span>
                                <button disabled={loading || (page + 1) * 10 >= metrics.leadCount} onClick={() => setPage(page + 1)}>Older</button>
                            </nav>
                        )}
                        {metrics && metrics.recentLeads.length > 0 && (
                            <Card className="glass border-white/5">
                                <CardHeader>
                                    <CardTitle className="text-xs font-bold uppercase tracking-widest text-white/70 flex items-center gap-2">
                                        <Users className="w-4 h-4" />
                                        {filters.find(([key])=>key===view)?.[1] ?? 'All sources including tests'} · {metrics.leadCount}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {metrics.recentLeads.map((lead, i) => (
                                            <motion.div
                                                key={lead.id}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: i * 0.1 }}
                                                className="flex flex-wrap items-center justify-between gap-3 p-3 glass rounded-xl hover:bg-white/5 cursor-pointer transition-colors group"
                                                role="button" tabIndex={0}
                                                onKeyDown={(event) => {
                                                    if (event.key === 'Enter' || event.key === ' ') {
                                                        event.preventDefault();
                                                        setSelectedLead(lead);
                                                    }
                                                }}
                                                onClick={() => setSelectedLead(lead)}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-pink/10 rounded-lg flex items-center justify-center group-hover:bg-pink/20 transition-colors">
                                                        <Users className="w-4 h-4 text-pink" />
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-bold flex flex-wrap items-center gap-2">
                                                            {lead.name}
                                                            {getScoreBadge(lead.score)}
                                                        </div>
                                                        <div className="flex flex-wrap items-center gap-2 text-xs text-white/80">
                                                            <Mail className="w-3 h-3" />
                                                            {lead.email}
                                                            {lead.company && (
                                                                <>
                                                                    <Building2 className="w-3 h-3 ml-1" />
                                                                    {lead.company}
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Badge
                                                        variant="outline"
                                                        className={`text-[10px] ${lead.status === 'new' ? 'border-gold/20 text-gold' :
                                                            lead.status === 'contacted' ? 'border-blue-400/20 text-blue-400' :
                                                                lead.status === 'qualified' ? 'border-emerald/20 text-emerald' :
                                                                    'border-white/10 text-white/70'
                                                            }`}
                                                    >
                                                        {lead.status}
                                                    </Badge>
                                                    <span className="text-[10px] text-white/70">
                                                        {new Date(lead.created_at).toLocaleString('en-ZA',{timeZone:'Africa/Johannesburg',dateStyle:'medium',timeStyle:'short'}) + ' SAST'}
                                                    </span>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>

                    <TabsContent value="clients" className="space-y-8 outline-none">
                        <div className="grid lg:grid-cols-2 gap-8">
                            <Card className="glass border-white/5">
                                <CardHeader>
                                    <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
                                        <Building2 className="w-5 h-5 text-gold" />
                                        Create client workspace
                                    </CardTitle>
                                    <CardDescription className="text-white/70">
                                        Provision a secure Supabase Auth login for a discovery call, pilot, or active AI workflow project.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <form onSubmit={handleCreateClient} className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-xs uppercase text-white/70 tracking-wider">Company Name</label>
                                            <Input
                                                value={newClientName}
                                                onChange={e => setNewClientName(e.target.value)}
                                                required
                                                className="bg-charcoal/50 border-white/10 text-white"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs uppercase text-white/70 tracking-wider">Business Email</label>
                                            <Input
                                                type="email"
                                                value={newClientEmail}
                                                onChange={e => setNewClientEmail(e.target.value)}
                                                required
                                                className="bg-charcoal/50 border-white/10 text-white"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs uppercase text-white/70 tracking-wider">Temporary Password</label>
                                            <Input
                                                type="password"
                                                value={newClientTempPassword}
                                                onChange={e => setNewClientTempPassword(e.target.value)}
                                                minLength={8}
                                                placeholder="Leave blank to use env default"
                                                autoComplete="new-password"
                                                className="bg-charcoal/50 border-white/10 text-white placeholder:text-white/70"
                                            />
                                        </div>
                                        <Button type="submit" disabled={isCreatingClient} className="w-full bg-gold text-charcoal hover:bg-gold/80">
                                            {isCreatingClient ? "Provisioning..." : "Create Portal Account"}
                                        </Button>
                                    </form>
                                </CardContent>
                            </Card>

                            <Card className="glass border-white/5">
                                <CardHeader>
                                    <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
                                        <Save className="w-5 h-5 text-gold" />
                                        Deliver reviewed artifacts
                                    </CardTitle>
                                    <CardDescription className="text-white/70">
                                        Upload proposals, workflow maps, ROI notes, and handover files into the client&apos;s private workspace.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <form onSubmit={handleUpload} className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-xs uppercase text-white/70 tracking-wider">Select Client</label>
                                            <select
                                                required
                                                value={selectedClientForUpload}
                                                onChange={(e) => setSelectedClientForUpload(e.target.value)}
                                                className="w-full bg-charcoal/80 border border-white/10 rounded-lg p-2 text-sm text-white"
                                            >
                                                <option value="" disabled>-- Choose Client --</option>
                                                {clients?.map(c => (
                                                    <option key={c.id} value={c.id}>
                                                        {c.company_name} {c.email ? `(${c.email})` : ''}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs uppercase text-white/70 tracking-wider">Document Title</label>
                                            <Input
                                                value={docTitle}
                                                onChange={e => setDocTitle(e.target.value)}
                                                required
                                                placeholder="e.g. AI Strategy Roadmap Q3"
                                                className="bg-charcoal/50 border-white/10 text-white"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs uppercase text-white/70 tracking-wider">PDF File</label>
                                            <Input
                                                type="file"
                                                accept=".pdf,.docx,.doc"
                                                onChange={e => setFile(e.target.files?.[0] || null)}
                                                required
                                                className="bg-charcoal/50 border-white/10 text-white/70 file:bg-white/10 file:text-gold file:border-0 file:rounded-md file:px-2 file:py-1 file:mr-4 file:text-xs"
                                            />
                                        </div>
                                        <Button type="submit" disabled={isUploading || clients.length === 0} className="w-full bg-white/10 text-white hover:bg-white/20 border-white/10 border">
                                            {isUploading ? "Uploading..." : "Upload to Client Portal"}
                                        </Button>
                                    </form>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            {/* Lead Details Modal */}
            {selectedLead && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/80 backdrop-blur-sm" onClick={() => setSelectedLead(null)}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="max-h-[88dvh] overflow-y-auto w-full max-w-2xl bg-charcoal border border-white/10 rounded-xl shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="p-6 border-b border-white/5 flex items-start justify-between bg-white/5">
                            <div>
                                <div className="flex flex-wrap items-center gap-3 mb-1">
                                    <h2 className="text-xl font-bold font-heading text-white">{selectedLead.name}</h2>
                                    {getScoreBadge(selectedLead.score)}
                                </div>
                                <div className="flex flex-wrap items-center gap-4 text-xs text-white/70">
                                    <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {selectedLead.email}</span>
                                    {selectedLead.company && <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> {selectedLead.company}</span>}
                                </div>
                            </div>
                            <Button variant="ghost" aria-label="Close enquiry" size="sm" onClick={() => setSelectedLead(null)} className="text-white/70 hover:text-white">✕</Button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">

                            <div>
                                <h4 className="mb-2 text-sm font-bold text-white">Original enquiry</h4>
                                <p className="whitespace-pre-wrap break-words text-white/90">{selectedLead.message || 'No message recorded.'}</p>
                                <a className="mt-3 inline-block text-gold underline" href={`mailto:${encodeURIComponent(selectedLead.email).replace('%40','@')}`}>Reply by email</a>
                            </div>
                            <div className="glass-gold p-4 rounded-lg border border-gold/10">
                                <h4 className="text-xs font-bold text-gold uppercase tracking-widest mb-2 flex items-center gap-2">
                                    <Zap className="w-3.5 h-3.5" /> AI Analysis
                                </h4>
                                <p className="text-sm text-white/80 leading-relaxed">
                                    {selectedLead.analysis || "Analysis pending..."}
                                </p>
                            </div>

                            {/* Draft Reply */}
                            {selectedLead.draft_reply && (
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <h4 className="text-xs font-bold text-white/70 uppercase tracking-widest">Draft Reply</h4>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="h-7 text-[10px] border-white/10 hover:bg-gold/10 hover:text-gold hover:border-gold/20"
                                            onClick={() => navigator.clipboard.writeText(selectedLead.draft_reply || "")}
                                        >
                                            Copy to Clipboard
                                        </Button>
                                    </div>
                                    <div className="bg-charcoal/50 border border-white/10 rounded-lg p-4 text-sm text-white/70 font-mono whitespace-pre-wrap">
                                        {selectedLead.draft_reply}
                                    </div>
                                </div>
                            )}

                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
}

// ─── Main Component ─── //
export default function AdminPage() {
    return <Dashboard />;
}

import React, { useState } from "react";
import {
    Target,
    Sparkles,
    ShieldCheck,
    Compass,
    Users,
    Leaf,
    BarChart3,
    Zap,
    Cpu,
} from "lucide-react";

function AboutPage() {
    const team = [
        { name: "Dinesh Kumar" },
        { name: "Gayathri Godini" },
        { name: "Rithika Ravichandran" },
        { name: "Anjupavani Boyapati" },
    ];
    const achievements =
        [
            "Built a robust backend with .NET & EF Core",
            "Designed a modern, responsive frontend with React & Tailwind",
            "Implemented secure authentication and access",
            "Delivered dynamic dashboards with KPI cards & tables",
            "Enabled workload shifting to avoid power breakage",
        ];




    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900">



            <main className="relative max-w-7xl mx-auto px-6 py-12">
                {/* Fresh hero — visual focus, no implied data fetches */}
                <section className="py-16 px-6 bg-white">
                    <div className="max-w-4xl mx-auto text-center">
                        <h1 className="text-4xl font-bold text-blue-800 mb-6">
                            Power Pulse
                        </h1>
                        <p className="text-lg text-gray-700 leading-relaxed mb-8">
                            Power Pulse is built to help industries take control of their energy usage.
                            By monitoring consumption across every line, we enable smarter decisions,
                            prevent costly disruptions, and drive efficiency at scale.
                        </p>
                        <div className="grid gap-6 md:grid-cols-3 text-left">
                            <div className="p-6  rounded-lg shadow-sm hover:shadow-lg transition">
                                <h3 className="text-xl font-semibold text-blue-700 mb-2">Visibility</h3>
                                <p className="text-gray-600">Make anomalies immediately visible with clear, actionable insights.</p>
                            </div>
                            <div className="p-6  rounded-lg shadow-sm hover:shadow-lg transition">
                                <h3 className="text-xl font-semibold text-blue-700 mb-2">Prioritization</h3>
                                <p className="text-gray-600">Focus on what matters most with guided next steps.</p>
                            </div>
                            <div className="p-6  rounded-lg shadow-sm hover:shadow-lg transition">
                                <h3 className="text-xl font-semibold text-blue-700 mb-2">Performance</h3>
                                <p className="text-gray-600">Designed for fast, lightweight operation that scales with your needs.</p>
                            </div>
                        </div>
                    </div>
                </section>


                <section className="bg-blue-50 py-12 px-6">
                    <h2 className="text-3xl font-semibold text-gray-800 mb-8 text-center">
                        How Power Pulse Helps
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                        {[
                            "Energy efficiency: track and reduce peak demand",
                            "Operational clarity: real-time insights into line performance",
                            "Decision support: data-driven strategies for cost savings",
                            "User empowerment: clean, accessible UI for all employees",
                        ].map((item, idx) => (
                            <div
                                key={idx}
                                className="rounded-xl bg-white shadow hover:shadow-lg p-6 transition text-center"
                            >
                                <p className="font-medium text-gray-700">{item}</p>
                            </div>
                        ))}
                    </div>
                </section>
                {/* Mission Cards */}
                <div className="bg-white py-12">
                    <div className="max-w-6xl mx-auto px-6">
                        <h2 style={{ fontFamily: '"Playfair Display", serif' }} className="text-3xl font-bold text-center mb-10">🎯 Our Mission</h2>

                        <div className="grid md:grid-cols-4 gap-6">
                            <MissionCard
                                icon={<Leaf />}
                                title="Save Energy"
                                desc="Reduce consumption through targeted alerts and baselines."
                            />
                            <MissionCard
                                icon={<BarChart3 />}
                                title="Analyze Data"
                                desc="Interactive analytics that surface patterns and anomalies."
                            />
                            <MissionCard
                                icon={<Target />}
                                title="Improve Efficiency"
                                desc="Focus efforts on fixes that deliver the largest savings."
                            />
                            <MissionCard
                                icon={<Zap />}
                                title="Reduce Cost"
                                desc="Lower operational expenses by cutting energy waste."
                            />
                        </div>
                    </div>
                </div>

                {/* Key Features */}
                <div className="bg-gray-50 py-12">
                    <div className="max-w-6xl mx-auto px-6">
                        <h2 style={{ fontFamily: '"Playfair Display", serif' }} className="text-3xl font-bold text-center mb-10">⚡ Key Features</h2>

                        <div className="grid md:grid-cols-3 gap-6">
                            <FeatureCard icon={<Compass />} text="Operator guides & checklists" />
                            <FeatureCard icon={<Sparkles />} text="Clear, prescriptive alerts" />
                            <FeatureCard icon={<ShieldCheck />} text="Simple validation rules" />
                            <FeatureCard icon={<Users />} text="Handover-friendly views" />
                            <FeatureCard icon={<Cpu />} text="Lightweight UI" />
                            <FeatureCard icon={<Target />} text="Configurable thresholds" />
                        </div>
                    </div>
                </div>



                {/* Team */}
                <section className="max-w-6xl mx-auto px-6 py-12">
                    <h2 className="text-3xl font-semibold text-gray-800 mb-8 text-center">
                        Meet Our Team
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                        {team.map((member) => (
                            <div
                                key={member.name}
                                className="rounded-xl bg-white shadow hover:shadow-lg p-6 text-center transition"
                            >
                                <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-r from-blue-500 to-blue-300 flex items-center justify-center mb-4 text-white font-bold text-xl">
                                    {member.name.charAt(0)}
                                </div>
                                <h3 className="text-lg font-semibold text-gray-800">
                                    {member.name}
                                </h3>
                            </div>
                        ))}
                    </div>
                </section>

                {/* FAQ (replacing testimonials) */}
                <section className="mt-10">
                    <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-100">
                        <h3 className="text-lg font-semibold mb-4">FAQ</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FAQItem
                                question="What data sources are supported?"
                                answer="Depends on your deployment — ask your administrator."
                            />

                            <FAQItem
                                question="How are baselines calculated?"
                                answer="From recent historical readings."
                            />

                            <FAQItem
                                question="How can I configure alerts?"
                                answer="Alerts are configured by your administrator in the Alerts settings."
                            />

                            <FAQItem
                                question="Can I export data or reports?"
                                answer="No — exports are not supported in this project."
                            />

                            <FAQItem
                                question="How is my data secured?"
                                answer="Access is role-based; check your organization's security policy."
                            />

                            <FAQItem
                                question="What is a recommended response workflow?"
                                answer="Check the alert, inspect the line trend, then assign the work."
                            />

                            <FAQItem
                                question="How long is historical data kept?"
                                answer="Depends on deployment — ask your administrator."
                            />

                            <FAQItem
                                question="Who do I contact for support?"
                                answer="Contact your internal administrator and include the alert ID if available."
                            />
                        </div>
                    </div>
                </section>



                <footer className="mt-10 text-center text-sm text-slate-500">© {new Date().getFullYear()} EnergyReadings — Built for operators.</footer>
            </main>
        </div>
    );
}
export default AboutPage;

/* ---------- Small reusable pieces ---------- */

function BackgroundBlobs() {
    return (
        <svg className="absolute -left-10 -top-20 w-96 opacity-30 mix-blend-multiply" viewBox="0 0 600 600" aria-hidden>
            <g transform="translate(300,300)">
                <circle r="200" fill="#a78bfa" />
                <circle r="140" fill="#60a5fa" transform="translate(120,-80)" />
            </g>
        </svg>
    );
}

function Pill({ children }) {
    return <div className="rounded-full bg-white/10 px-3 py-1 inline-flex items-center">{children}</div>;
}

function TinyStat({ label, value }) {
    return (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
            <div className="text-xs text-slate-500">{label}</div>
            <div className="mt-1 font-semibold text-lg">{value}</div>
        </div>
    );
}

function FeatureCard({ icon, title, desc, text }) {
    const body = title || desc || text || "";
    return (
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 hover:shadow-lg transition">
            <div className="flex items-start gap-3">
                <div className="inline-flex items-center justify-center rounded-md bg-slate-50 p-2">{icon}</div>
                <div>
                    {title && <div className="text-sm font-semibold">{title}</div>}
                    <div className="text-sm text-slate-600 mt-1">{desc || text}</div>
                </div>
            </div>
        </div>
    );
}

function MissionCard({ icon, title, desc }) {
    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 text-center hover:shadow-lg transition">
            <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-md bg-gradient-to-br from-indigo-50 to-cyan-50 mb-3">{icon}</div>
            <div className="font-semibold text-slate-900">{title}</div>
            {desc && <div className="text-sm text-slate-600 mt-2">{desc}</div>}
        </div>
    );
}

function FAQItem({ question, answer }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="border-b border-slate-100 py-3">
            <button onClick={() => setOpen((s) => !s)} className="w-full text-left flex items-center justify-between gap-4">
                <span className="font-medium text-slate-800">{question}</span>
                <span className="text-slate-500">{open ? '−' : '+'}</span>
            </button>
            {open && <p className="mt-2 text-sm text-slate-600">{answer}</p>}
        </div>
    );
}

function ContactCard() {
    const [email, setEmail] = useState("");
    const [msg, setMsg] = useState("");
    const [sent, setSent] = useState(false);

    function submit(e) {
        e.preventDefault();
        setSent(true);
        setTimeout(() => {
            setEmail("");
            setMsg("");
            setSent(false);
        }, 1500);
    }

    return (
        <form onSubmit={submit} className="w-full md:w-auto flex gap-2">
            <input type="email" required placeholder="your@company.com" value={email} onChange={(e) => setEmail(e.target.value)} className="px-3 py-2 rounded-md border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
            <input type="text" placeholder="Short note (optional)" value={msg} onChange={(e) => setMsg(e.target.value)} className="px-3 py-2 rounded-md border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
            <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md font-semibold hover:bg-indigo-700">{sent ? 'Sent' : 'Contact'}</button>
        </form>
    );
}

function getInitials(name = "") {
    return name
        .split(" ")
        .map((n) => n[0] || "")
        .slice(0, 2)
        .join("")
        .toUpperCase();
}

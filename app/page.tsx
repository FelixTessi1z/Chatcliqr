"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  MessageSquare,
  Sparkles,
  BarChart3,
  Code2,
  CheckCircle2,
  Globe,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";  // Adjust if needed

// Message interface for chat types
interface Message {
  user: string;
  bot: string;
}

// AnimatedCounter component (already in your code, kept as-is)
function AnimatedCounter(
  { from, to, duration = 2000, decimals = 0 }: { from: number; to: number; duration?: number; decimals?: number }
) {
  const [count, setCount] = useState<number>(from);

  useEffect(() => {
    let startTime: number | undefined;
    let animationFrame: number;

    const animate = (currentTime: number) => {
      if (startTime === undefined) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const current = from + (to - from) * progress;
      setCount(decimals > 0 ? Number.parseFloat(current.toFixed(decimals)) : Math.floor(current));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [from, to, duration, decimals]);

  return <>{count.toLocaleString()}</>;
}

export default function LandingPage() {
  // All useState at top level (fixes invalid hook call)
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");
  const [showChatBubble, setShowChatBubble] = useState(true);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [conversationHistory, setConversationHistory] = useState<{ role: string; content: string }[]>([]);

  // Chat send function
const sendChatMessage = async () => {
  if (!chatInput.trim()) return;

  const botId = "9aCHjvAHnuf94PW1mdLw";

  // Add user message to UI immediately
  setChatMessages(prev => [...prev, { user: chatInput, bot: "" }]);

  // Index of the new message
  const msgIndex = chatMessages.length;

  const response = await fetch("/api/chat", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: chatInput,
      bot_id: botId,
      history: conversationHistory,
    }),
  });

  // Streaming reader
  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let botText = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    botText += decoder.decode(value);

    // Update typing effect for this message
    setChatMessages(prev => {
      const updated = [...prev];
      updated[msgIndex] = { ...updated[msgIndex], bot: botText };
      return updated;
    });
  }

  // Update memory after completion
  setConversationHistory(prev => [
    ...prev,
    { role: "user", content: chatInput },
    { role: "assistant", content: botText },
  ]);

  setChatInput("");
};


// Pricing plans data

  const pricingPlans = [
    {
      name: "Free",
      monthly: 0,
      annual: 0,
      messages: "100 / mo",
      bots: 1,
      seats: 1,
      features: ["Try Chatcliqr risk-free", "Basic model", "Limited data training", "Community support"],
      highlighted: false,
    },
    {
      name: "Hobby",
      monthly: 39,
      annual: 390,
      messages: "2,000 / mo",
      bots: 1,
      seats: 1,
      features: ["GPT-5 mini powered", "Custom training", "Website embed", "Basic analytics", "Email support"],
      highlighted: false,
    },
    {
      name: "Standard",
      monthly: 119,
      annual: 1190,
      messages: "12,000 / mo",
      bots: 2,
      seats: 3,
      features: ["Team collaboration", "API access", "Integrations", "Lead capture", "Priority support"],
      highlighted: true,
    },
    {
      name: "Pro",
      monthly: 319,
      annual: 3190,
      messages: "40,000 / mo",
      bots: 5,
      seats: "5+",
      features: ["Advanced analytics", "White-label UI", "Priority support", "CRM sync", "Custom domain"],
      highlighted: false,
    },
    {
      name: "Enterprise",
      monthly: null,
      annual: null,
      messages: "Unlimited",
      bots: "Unlimited",
      seats: "Unlimited",
      features: [
        "Private hosting",
        "Dedicated instance",
        "SLA & support manager",
        "Custom integrations",
        "Onboarding included",
      ],
      highlighted: false,
    },
  ];

  const planComparisonFeatures = [
    { feature: "Monthly Price", hobby: "$39/mo", standard: "$119/mo", pro: "$319/mo" },
    { feature: "AI Message Credits / Month", hobby: "2,000", standard: "12,000", pro: "40,000" },
    { feature: "AI Agents / Chatbots", hobby: "1", standard: "2", pro: "3" },
    { feature: "AI Actions per Agent", hobby: "5", standard: "10", pro: "15" },
    { feature: "Advanced Models (GPT-5-level)", hobby: false, standard: true, pro: true },
    { feature: "Embedding & Integrations", hobby: true, standard: true, pro: true },
    { feature: "Custom Branding / White Label", hobby: false, standard: false, pro: true },
    { feature: "API Access", hobby: true, standard: true, pro: true },
    { feature: "Analytics Dashboard", hobby: "Basic", standard: "Standard", pro: "Advanced" },
    { feature: "Seats / Team Members", hobby: "1", standard: "3", pro: "5+" },
    { feature: "File Uploads / Docs per Agent", hobby: "10", standard: "Unlimited", pro: "Unlimited" },
    { feature: "Data Retention Period", hobby: "14 days", standard: "30 days", pro: "90 days" },
    { feature: "Email Support", hobby: true, standard: "Priority", pro: "Priority + Live Chat" },
    { feature: "Overage Pricing", hobby: "$0.001/msg", standard: "$0.001/msg", pro: "$0.0008/msg" },
  ];

  const competitorComparison = [
    {
      metric: "Monthly Price",
      chatcliqr: "$39 → $119 → $319",
      competitor1: "~$65 → $169 → $499",
      competitor2: "~$59 → $129 → $499",
      competitor3: "Free (requires dev setup)",
    },
    {
      metric: "Messages Included / Plan",
      chatcliqr: "2,000 → 12,000 → 40,000+",
      competitor1: "1,000 → 5,000 → 25000",
      competitor2: "2,500 → 7,500 → 25,000",
      competitor3: "Unlimited",
    },
    {
      metric: "Branding / White-Label",
      chatcliqr: "Pro tier+($319)",
      competitor1: "Business tier+($499)",
      competitor2: "Advanced tier+($499)",
      competitor3: "Fully customizable",
    },
    {
      metric: "Ease of Use (no-code)",
      chatcliqr: "Built for everyone",
      competitor1: "Moderate curve",
      competitor2: "Moderate (AI focus)",
      competitor3: "Developer-oriented",
    },
    {
      metric: "Embed / Multi-domain Support",
      chatcliqr: "Unlimited embeds",
      competitor1: "Limited per plan",
      competitor2: "Domain limits",
      competitor3: "Fully flexible",
    },
    {
      metric: "Support Level",
      chatcliqr: "Priority on higher tiers",
      competitor1: "Standard / enterprise",
      competitor2: "Priority on higher tiers",
      competitor3: "Community only",
    },
  ];

  const costBenefitComparison = [
    {
      option: "Hire Developer + Designer",
      cost: "$3,000 – $85,000",
      time: "4–12 weeks",
      maintenance: "$200–$1,000/mo",
      result: "Slow, expensive, requires tech",
    },
    {
      option: "Build It Yourself (DIY Tools)",
      cost: "$500 – $2,000",
      time: "2–4 weeks",
      maintenance: "Full manual setup",
      result: "Moderate cost, complex",
    },
    {
      option: "Use Chatcliqr",
      cost: "$39 – $319/mo",
      time: "Minutes",
      maintenance: "None",
      result: "Instant setup, full automation",
    },
  ];

  const testimonials = [
    {
      name: "Sarah K.",
      role: "eCommerce founder",
      avatar: "S",
      quote:
        "I automated 70% of customer DMs in a week. Sales increased by 25% and response time dropped from hours to seconds.",
      company: "Fashion Store Co.",
    },
    {
      name: "Josh D.",
      role: "Marketing agency owner",
      avatar: "J",
      quote:
        "Clients think we have a full-time support team now. We're charging more and delivering better service with Chatcliqr.",
      company: "Digital Growth Agency",
    },
    {
      name: "Linda A.",
      role: "Consultant",
      avatar: "L",
      quote: "Setup took 10 minutes. The ROI was immediate. I'm now handling 3x more clients without hiring.",
      company: "Business Consulting",
    },
    {
      name: "Marcus T.",
      role: "SaaS founder",
      avatar: "M",
      quote:
        "Our support tickets dropped by 60%. Chatcliqr handles common questions perfectly, freeing our team for complex issues.",
      company: "TechFlow Solutions",
    },
    {
      name: "Emma R.",
      role: "Restaurant owner",
      avatar: "E",
      quote:
        "Reservations and FAQs are now automated. We've reduced no-shows by 40% and improved customer satisfaction.",
      company: "Urban Bistro",
    },
  ];

  const useCases = [
    {
      icon: "🛍️",
      title: "E-Commerce",
      description: "Answer product questions, handle returns, and capture leads 24/7",
      benefits: ["Reduce support tickets by 60%", "Increase average order value", "Improve customer satisfaction"],
    },
    {
      icon: "💼",
      title: "SaaS & Tech",
      description: "Onboard users faster and reduce support burden with instant answers",
      benefits: ["Faster user onboarding", "Reduce support costs", "Improve retention"],
    },
    {
      icon: "🏥",
      title: "Healthcare & Services",
      description: "Schedule appointments, answer FAQs, and qualify leads automatically",
      benefits: ["Reduce no-shows", "Qualify leads", "Improve patient experience"],
    },
    {
      icon: "📚",
      title: "Education",
      description: "Answer student questions, provide course support, and automate admissions",
      benefits: ["24/7 student support", "Reduce admin work", "Improve engagement"],
    },
    {
      icon: "🏢",
      title: "Agencies & Freelancers",
      description: "White-label chatbots for your clients and scale your service offerings",
      benefits: ["New revenue stream", "White-label branding", "Scale without hiring"],
    },
    {
      icon: "🎯",
      title: "Lead Generation",
      description: "Qualify leads, collect contact info, and nurture prospects automatically",
      benefits: ["Capture more leads", "Qualify automatically", "Reduce sales cycle"],
    },
  ];

  const caseStudies = [
    {
      company: "Fashion Store Co.",
      industry: "E-Commerce",
      challenge: "Overwhelmed with customer DMs across WhatsApp and website",
      solution: "Deployed Chatcliqr to handle product questions and order status",
      results: [
        "70% of DMs automated",
        "25% increase in sales",
        "Response time: hours → seconds",
        "Customer satisfaction: 4.2 → 4.8/5",
      ],
      metric: "70%",
      metricLabel: "DMs Automated",
    },
    {
      company: "Digital Growth Agency",
      industry: "Marketing Agency",
      challenge: "Clients expected 24/7 support but team was stretched thin",
      solution: "Built white-labeled chatbots for each client using Chatcliqr",
      results: [
        "Clients perceive full-time support team",
        "Agency charges 30% more per client",
        "Support quality improved",
        "Team can focus on strategy",
      ],
      metric: "30%",
      metricLabel: "Price Increase",
    },
    {
      company: "TechFlow Solutions",
      industry: "SaaS",
      challenge: "Support tickets consuming 40% of engineering time",
      solution: "Trained chatbot on documentation and common issues",
      results: [
        "Support tickets reduced by 60%",
        "Onboarding time cut in half",
        "User satisfaction improved",
        "Engineering team freed for product work",
      ],
      metric: "60%",
      metricLabel: "Tickets Reduced",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="glass-strong sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <MessageSquare className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold">Chatcliqr</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Features
            </a>
            <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </a>
            <a href="#faq" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              FAQ
            </a>
            <ThemeToggle />
            <Link href="/login">
              <Button variant="outline" size="sm" className="btn-click bg-transparent">
                Log in
              </Button>
            </Link>
          </nav>
          <div className="md:hidden">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-5xl mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <Badge variant="secondary" className="text-sm px-4 py-1.5 glass">
            <Sparkles className="h-3.5 w-3.5 mr-1.5 inline" />
            Powered by GPT-5
          </Badge>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-balance leading-tight overflow-hidden">
            Let AI handle your customer conversations while you focus on growth.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto text-pretty leading-relaxed">
            Automate support, leads, and sales — at half the cost of other tools. Train your chatbot in minutes, deploy
            anywhere, and start growing with AI.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link href="/signup">
              <Button size="lg" className="text-base px-8 shadow-lg shadow-primary/25 btn-click">
                Start 7-Day Free Trial
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="text-base px-8 bg-transparent btn-click">
              View Demo
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">No credit card required • Cancel anytime</p>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-balance">
              Everything you need to automate conversations
            </h2>
            <p className="text-muted-foreground text-lg">Powerful features that work together seamlessly</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="glass hover:glass-strong transition-all duration-300 hover:scale-105 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Smart Conversations</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Powered by GPT-5. Delivers natural, context-aware replies to every question.
                </p>
              </CardContent>
            </Card>

            <Card
              className="glass hover:glass-strong transition-all duration-300 hover:scale-105 animate-in fade-in slide-in-from-bottom-4 duration-1000"
              style={{ animationDelay: "100ms" }}
            >
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <Code2 className="h-6 w-6 text-accent" />
                </div>
                <CardTitle className="text-xl">No-Code Builder</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Train your bot on text, PDFs, or website links in seconds.
                </p>
              </CardContent>
            </Card>

            <Card
              className="glass hover:glass-strong transition-all duration-300 hover:scale-105 animate-in fade-in slide-in-from-bottom-4 duration-1000"
              style={{ animationDelay: "200ms" }}
            >
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Analytics & Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Track messages, engagement, and performance inside your dashboard.
                </p>
              </CardContent>
            </Card>

            <Card
              className="glass hover:glass-strong transition-all duration-300 hover:scale-105 animate-in fade-in slide-in-from-bottom-4 duration-1000"
              style={{ animationDelay: "300ms" }}
            >
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <Globe className="h-6 w-6 text-accent" />
                </div>
                <CardTitle className="text-xl">Multi-Platform Embed</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Add Chatcliqr to any website or app with one line of code.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Integrations Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-balance">Works with your favorite tools</h2>
            <p className="text-muted-foreground text-lg">
              Connect Chatcliqr to the platforms you already use — automate without limits.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {[
              { icon: "🛍️", name: "Shopify", desc: "Answer customer questions and boost conversions." },
              { icon: "🌐", name: "WordPress / Webflow", desc: "Embed AI on your site in one click." },
              { icon: "💬", name: "WhatsApp / Telegram", desc: "Automate DMs and inquiries." },
              { icon: "⚙️", name: "Zapier / Make", desc: "Trigger workflows and sync leads." },
              { icon: "📣", name: "Slack / Discord", desc: "Support your team and community instantly." },
            ].map((integration, idx) => (
              <Card
                key={idx}
                className="glass hover:glass-strong transition-all duration-300 hover:scale-105 hover:-translate-y-1 flex flex-col items-center text-center p-6 animate-in fade-in slide-in-from-bottom-4 duration-1000"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="text-4xl mb-3">{integration.icon}</div>
                <h3 className="font-semibold text-foreground mb-2">{integration.name}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{integration.desc}</p>
              </Card>
            ))}
          </div>
          <div className="text-center mt-12">
            <p className="text-sm text-muted-foreground">
              Coming soon: native Notion, Stripe, and Google Sheets integrations.
            </p>
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-balance">Built for every industry</h2>
            <p className="text-muted-foreground text-lg">
              See how Chatcliqr transforms customer conversations across different sectors
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {useCases.map((useCase, idx) => (
              <Card
                key={idx}
                className="glass hover:glass-strong transition-all duration-300 hover:scale-105 hover:-translate-y-1 animate-in fade-in slide-in-from-bottom-4 duration-1000"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <CardHeader>
                  <div className="text-4xl mb-3">{useCase.icon}</div>
                  <CardTitle className="text-xl">{useCase.title}</CardTitle>
                  <CardDescription>{useCase.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {useCase.benefits.map((benefit, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span className="text-sm text-muted-foreground">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Case Studies Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-balance">Customer success stories</h2>
            <p className="text-muted-foreground text-lg">Real results from real businesses using Chatcliqr</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {caseStudies.map((study, idx) => (
              <Card
                key={idx}
                className="glass hover:glass-strong transition-all duration-300 hover:scale-105 hover:-translate-y-1 animate-in fade-in slide-in-from-bottom-4 duration-1000"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <CardTitle className="text-lg">{study.company}</CardTitle>
                      <CardDescription className="text-xs">{study.industry}</CardDescription>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-primary">{study.metric}</div>
                      <div className="text-xs text-muted-foreground">{study.metricLabel}</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1">Challenge</p>
                    <p className="text-sm">{study.challenge}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1">Solution</p>
                    <p className="text-sm">{study.solution}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-2">Results</p>
                    <ul className="space-y-1">
                      {study.results.map((result, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="h-3 w-3 text-primary shrink-0 mt-0.5" />
                          <span className="text-xs text-muted-foreground">{result}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Video Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-in fade-in slide-in-from-left-4 duration-1000 space-y-8">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold mb-4 text-balance">
                  Build a chatbot in 5 minutes — see it in action
                </h2>
                <p className="text-muted-foreground text-lg">
                  Watch how fast you can train and launch your first AI assistant using Chatcliqr's no-code builder.
                </p>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-foreground">Upload files or paste links to train your bot.</p>
                    <p className="text-sm text-muted-foreground">No manual setup required.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-foreground">Test in real-time before deploying.</p>
                    <p className="text-sm text-muted-foreground">See exactly how your bot responds.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-foreground">Embed anywhere in seconds.</p>
                    <p className="text-sm text-muted-foreground">One line of code, unlimited websites.</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <Button size="lg" className="text-base px-8 shadow-lg shadow-primary/25 btn-click">
                  Watch Demo
                </Button>
                <Link href="/signup">
                  <Button size="lg" variant="outline" className="text-base px-8 bg-transparent btn-click">
                    Start Free Trial
                  </Button>
                </Link>
              </div>
            </div>
            <div className="animate-in fade-in slide-in-from-right-4 duration-1000">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-3xl blur-2xl"></div>
                <div className="relative glass-strong rounded-3xl p-8 flex items-center justify-center min-h-96 border border-primary/20">
                  <div className="text-6xl mb-4">▶</div>
                  <p className="text-center text-muted-foreground">
                    Watch how fast you can build your first AI assistant
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-in fade-in slide-in-from-left-4 duration-1000 space-y-8">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold mb-4 text-balance">Security that earns your trust</h2>
                <p className="text-muted-foreground text-lg">
                  Your data stays private, encrypted, and fully under your control.
                </p>
              </div>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">End-to-End Encryption</p>
                    <p className="text-sm text-muted-foreground">All data encrypted in transit and at rest.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">GDPR-Ready</p>
                    <p className="text-sm text-muted-foreground">Fully compliant with European privacy standards.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">Hosted on Supabase + Vercel</p>
                    <p className="text-sm text-muted-foreground">Reliable, globally distributed infrastructure.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">Data Isolation</p>
                    <p className="text-sm text-muted-foreground">Each chatbot's data stored securely per account.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">Privacy-First AI</p>
                    <p className="text-sm text-muted-foreground">Your data never used to train external models.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="animate-in fade-in slide-in-from-right-4 duration-1000">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-3xl blur-2xl"></div>
                <div className="relative glass-strong rounded-3xl p-12 flex flex-col items-center justify-center min-h-96 border border-primary/20">
                  <div className="text-7xl mb-4">🔒</div>
                  <p className="text-center text-muted-foreground font-semibold">Enterprise-Grade Security</p>
                </div>
              </div>
              <div className="mt-8 flex flex-wrap gap-3 justify-center">
                <Badge variant="secondary" className="glass px-4 py-2">
                  GDPR Compliant
                </Badge>
                <Badge variant="secondary" className="glass px-4 py-2">
                  AES-256 Encryption
                </Badge>
                <Badge variant="secondary" className="glass px-4 py-2">
                  99.9% Uptime
                </Badge>
                <Badge variant="secondary" className="glass px-4 py-2">
                  Privacy-First AI
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="container mx-auto px-4 py-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-balance">Simple, transparent pricing</h2>
            <p className="text-muted-foreground text-lg mb-8">
              All paid plans include a 7-day free trial. No credit card required.
            </p>

            {/* Billing Toggle */}
            <div className="inline-flex items-center gap-3 glass p-1.5 rounded-full">
              <button
                onClick={() => setBillingCycle("monthly")}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all btn-click ${
                  billingCycle === "monthly"
                    ? "bg-primary text-primary-foreground shadow-lg"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle("annual")}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all btn-click ${
                  billingCycle === "annual"
                    ? "bg-primary text-primary-foreground shadow-lg"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Annual
                <Badge variant="secondary" className="ml-2 text-xs">
                  Save 2 months
                </Badge>
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
            {pricingPlans.map((plan, index) => (
              <Card
                key={index}
                className={`glass relative transition-all duration-300 animate-in fade-in slide-in-from-bottom-4 duration-1000 ${
                  plan.highlighted
                    ? "hover:bg-blue-50/60 dark:hover:bg-blue-950/70 hover:shadow-2xl hover:shadow-primary/40 hover:scale-110 hover:glow-pulse"
                    : "hover:glass-strong hover:scale-105 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1"
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {plan.highlighted && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary to-accent">
                    Most Popular
                  </Badge>
                )}
                <CardHeader>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <div className="pt-4">
                    {plan.monthly === null ? (
                      <div>
                        <span className="text-3xl font-bold">Custom</span>
                      </div>
                    ) : (
                      <div>
                        <span className="text-4xl font-bold">
                          ${billingCycle === "monthly" ? plan.monthly : Math.floor(plan.annual / 12)}
                        </span>
                        <span className="text-muted-foreground">/mo</span>
                        {billingCycle === "annual" && plan.annual > 0 && (
                          <div className="text-xs text-muted-foreground mt-1">${plan.annual} billed annually</div>
                        )}
                      </div>
                    )}
                  </div>
                  <CardDescription className="text-sm pt-2">
                    <div className="space-y-1">
                      <div className="font-semibold text-foreground">{plan.messages} messages</div>
                      <div>
                        {plan.bots} {typeof plan.bots === "number" && plan.bots === 1 ? "bot" : "bots"} • {plan.seats}{" "}
                        {typeof plan.seats === "number" && plan.seats === 1 ? "seat" : "seats"}
                      </div>
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <span className="text-sm leading-relaxed">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Link href="/signup">
                    <Button
                      className={`w-full btn-click ${plan.highlighted ? "" : "bg-transparent"}`}
                      variant={plan.highlighted ? "default" : "outline"}
                    >
                      {plan.monthly === null ? "Coming soon" : "Start Free Trial"}
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">
              Overage: <span className="font-semibold">$0.001 per message</span> beyond your plan limit • Auto-upgrade
              prompt at 90% quota<br />Message credit: Each message credit equals one full AI reply <span className="font-semibold"> (≈400 tokens total)</span> • Credits reset monthly based on your plan.
            </p>
          </div>
        </div>
      </section>

      {/* Trust Row */}
      <section className="container mx-auto px-4 py-16 border-t border-border">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="text-center animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                <AnimatedCounter from={0} to={2000} duration={2000} />
                <span>+</span>
              </div>
              <p className="text-muted-foreground">Trusted by teams worldwide</p>
            </div>

            <div
              className="text-center animate-in fade-in slide-in-from-bottom-4 duration-1000"
              style={{ animationDelay: "100ms" }}
            >
              <div className="text-4xl md:text-5xl font-bold text-accent mb-2">
                <AnimatedCounter from={0} to={25} duration={2000} />
                <span>+</span>
              </div>
              <p className="text-muted-foreground">Serving customers in countries</p>
            </div>

            <div
              className="text-center animate-in fade-in slide-in-from-bottom-4 duration-1000"
              style={{ animationDelay: "200ms" }}
            >
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                <AnimatedCounter from={0} to={99.9} duration={2000} decimals={1} />
                <span>%</span>
              </div>
              <p className="text-muted-foreground">Uptime guaranteed</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Badge variant="secondary" className="glass px-4 py-2">
              ✓ Verified by Stripe
            </Badge>
            <Badge variant="secondary" className="glass px-4 py-2">
              🔒 SSL Secured
            </Badge>
            <Badge variant="secondary" className="glass px-4 py-2">
              ⚡ Built with OpenAI
            </Badge>
            <Badge variant="secondary" className="glass px-4 py-2">
              🌍 GDPR Compliant
            </Badge>
            <Badge variant="secondary" className="glass px-4 py-2">
              🛡️ AES-256 Encryption
            </Badge>
          </div>
        </div>
      </section>

      {/* Plan Comparison Table */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-balance">Compare Plans</h2>
            <p className="text-muted-foreground text-lg">
              Pick a plan that scales with your conversations — not your stress.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-4 px-4 font-semibold">Feature</th>
                  <th className="text-center py-4 px-4 font-semibold">Hobby</th>
                  <th className="text-center py-4 px-4 font-semibold">Standard</th>
                  <th className="text-center py-4 px-4 font-semibold">Pro</th>
                </tr>
              </thead>
              <tbody>
                {planComparisonFeatures.map((row, idx) => (
                  <tr key={idx} className="border-b border-border/50 hover:bg-primary/5 transition-colors">
                    <td className="py-4 px-4 font-medium text-foreground">{row.feature}</td>
                    <td className="text-center py-4 px-4 text-muted-foreground">
                      {typeof row.hobby === "boolean" ? (
                        row.hobby ? (
                          <Check className="h-5 w-5 text-primary mx-auto" />
                        ) : (
                          <X className="h-5 w-5 text-muted-foreground mx-auto" />
                        )
                      ) : (
                        row.hobby
                      )}
                    </td>
                    <td className="text-center py-4 px-4 text-muted-foreground">
                      {typeof row.standard === "boolean" ? (
                        row.standard ? (
                          <Check className="h-5 w-5 text-primary mx-auto" />
                        ) : (
                          <X className="h-5 w-5 text-muted-foreground mx-auto" />
                        )
                      ) : (
                        row.standard
                      )}
                    </td>
                    <td className="text-center py-4 px-4 text-muted-foreground">
                      {typeof row.pro === "boolean" ? (
                        row.pro ? (
                          <Check className="h-5 w-5 text-primary mx-auto" />
                        ) : (
                          <X className="h-5 w-5 text-muted-foreground mx-auto" />
                        )
                      ) : (
                        row.pro
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Competitor Comparison */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-balance">Why Chatcliqr Outperforms the Rest</h2>
            <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
              There are many chatbot tools — but most force you to compromise: high costs for low usage, branding
              restrictions, or hidden overage fees. Chatcliqr is built to put power, clarity, and affordability in your
              hands.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-4 px-4 font-semibold">Feature / Metric</th>
                  <th className="text-center py-4 px-4 font-semibold text-primary">Chatcliqr</th>
                  <th className="text-center py-4 px-4 font-semibold">Chatbot.com</th>
                  <th className="text-center py-4 px-4 font-semibold">Tidio</th>
                  <th className="text-center py-4 px-4 font-semibold">Botpress</th>
                </tr>
              </thead>
              <tbody>
                {competitorComparison.map((row, idx) => (
                  <tr key={idx} className="border-b border-border/50 hover:bg-primary/5 transition-colors">
                    <td className="py-4 px-4 font-medium text-foreground">{row.metric}</td>
                    <td className="text-center py-4 px-4 text-primary font-semibold">{row.chatcliqr}</td>
                    <td className="text-center py-4 px-4 text-muted-foreground">{row.competitor1}</td>
                    <td className="text-center py-4 px-4 text-muted-foreground">{row.competitor2}</td>
                    <td className="text-center py-4 px-4 text-muted-foreground">{row.competitor3}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Cost Benefit Table */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-balance">
              Why spend thousands building a chatbot?
            </h2>
            <p className="text-muted-foreground text-lg">
              Chatcliqr gives you everything at less than 1% of traditional development cost.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-4 px-4 font-semibold">Option</th>
                  <th className="text-center py-4 px-4 font-semibold">Upfront Cost</th>
                  <th className="text-center py-4 px-4 font-semibold">Time to Build</th>
                  <th className="text-center py-4 px-4 font-semibold">Ongoing Maintenance</th>
                  <th className="text-center py-4 px-4 font-semibold">Result</th>
                </tr>
              </thead>
              <tbody>
                {costBenefitComparison.map((row, idx) => (
                  <tr
                    key={idx}
                    className={`border-b border-border/50 hover:bg-primary/5 transition-colors ${idx === 2 ? "bg-primary/10" : ""}`}
                  >
                    <td className="py-4 px-4 font-medium text-foreground">{row.option}</td>
                    <td className="text-center py-4 px-4 text-muted-foreground">{row.cost}</td>
                    <td className="text-center py-4 px-4 text-muted-foreground">{row.time}</td>
                    <td className="text-center py-4 px-4 text-muted-foreground">{row.maintenance}</td>
                    <td className="text-center py-4 px-4 text-muted-foreground">{row.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Testimonials Carousel */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-balance">Loved by businesses worldwide</h2>
            <p className="text-muted-foreground text-lg">See what our customers have to say</p>
          </div>

          <div className="relative">
            <Card className="glass animate-in fade-in duration-500">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-2xl font-bold text-white">
                    {testimonials[testimonialIndex].avatar}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{testimonials[testimonialIndex].name}</CardTitle>
                    <CardDescription className="text-sm">{testimonials[testimonialIndex].role}</CardDescription>
                    <p className="text-xs text-muted-foreground mt-1">{testimonials[testimonialIndex].company}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-lg text-muted-foreground leading-relaxed italic">
                  "{testimonials[testimonialIndex].quote}"
                </p>
              </CardContent>
            </Card>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between mt-8">
              <button
                onClick={() => setTestimonialIndex((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))}
                className="p-2 rounded-full glass hover:glass-strong transition-all duration-300 hover:scale-110 btn-click"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              {/* Dots */}
              <div className="flex gap-2">
                {testimonials.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setTestimonialIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === testimonialIndex ? "bg-primary w-8" : "bg-muted w-2 hover:bg-muted-foreground"
                    }`}
                  />
                ))}
              </div>

              <button
                onClick={() => setTestimonialIndex((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1))}
                className="p-2 rounded-full glass hover:glass-strong transition-all duration-300 hover:scale-110 btn-click"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Founder Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-balance">Meet the Founder</h2>
            <p className="text-muted-foreground text-lg">
              Built by a solo founder passionate about making AI accessible to everyone
            </p>
          </div>
          <div className="max-w-2xl mx-auto">
            <Card className="glass hover:glass-strong transition-all duration-300 hover:scale-105 hover:-translate-y-1 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <CardHeader className="text-center">
                <motion.div
                  whileHover={{ scale: 1.05, rotate: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 10 }}
                  className="flex justify-center mb-6"
                >
                  <Image
                    src="/the-profile-pic.png"
                    alt="Founder TessiJay"
                    width={128}
                    height={128}
                    className="rounded-full border-4 border-primary shadow-lg"
                  />
                </motion.div>
                <CardTitle className="text-2xl">TessiJay</CardTitle>
                <CardDescription className="text-base text-primary font-semibold mt-2">Chatcliqr AI</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-semibold text-foreground mb-2">The Vision</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    A lot of businesses seem to be struggling with customer conversations. They were either paying
                    thousands for custom development or settling for expensive, complicated tools. Something different had
                    to be created — a platform that's powerful, affordable, and actually easy to use.<br /><br />
                    Chatcliqr was built to help creators, founders, and businesses automate real conversations — without
                    needing to code or spend thousands hiring devs. Every update, every line of code is made with purpose
                    — to make AI assistants simple, powerful, and yours.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-2">The Mission</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Chatcliqr's aim is to democratize AI chatbots. Every business — from solo entrepreneurs to growing
                    agencies — should have access to enterprise-grade conversational AI without the enterprise price tag
                    or complexity.
                  </p>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <div className="w-full">
                  <p className="text-sm text-muted-foreground mb-3">Let's connect</p>
                  <div className="flex gap-3 justify-center">
                    <Button variant="outline" size="sm" className="bg-transparent btn-click">
                      Twitter
                    </Button>
                    <Button variant="outline" size="sm" className="bg-transparent btn-click">
                      LinkedIn
                    </Button>
                    <Button variant="outline" size="sm" className="bg-transparent btn-click">
                      Email
                    </Button>
                  </div>
                </div>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-balance">Frequently asked questions</h2>
            <p className="text-muted-foreground text-lg">
              Everything you need to know before you start automating your conversations.
            </p>
          </div>
          <Accordion type="single" collapsible className="space-y-4">
            {[
              {
                question: "How does the 7-day free trial work?",
                answer:
                  "You get full access to your chosen plan for 7 days — no credit card required. You can create, train, and deploy your chatbot anywhere. After 7 days, you can upgrade to a paid plan or continue using the Free plan with limited features. Your data and bots are safely stored either way.",
              },
              {
                question: "What happens if I exceed my monthly message limit?",
                answer:
                  "No surprises. When you reach 90% of your quota, Chatcliqr notifies you. If you go over, you'll only pay $0.001 per extra message — or you can upgrade your plan anytime. You can track usage in real time on your dashboard.",
              },
              {
                question: "Do I need coding or design skills?",
                answer:
                  "Not at all. Chatcliqr is built for everyone — creators, small business owners, and agencies alike. Just upload your files or paste your website link; Chatcliqr trains itself and handles the rest. You can also customize colors, icons, and chat styles visually — no code needed.",
              },
              {
                question: "Can I connect Chatcliqr to multiple websites or clients?",
                answer:
                  "Yes! You can embed your chatbot on unlimited websites within your plan's bot limit. If you're an agency or freelancer managing multiple clients, the Pro Plan is ideal — it allows white-labeling, custom branding, and multi-domain setup.",
              },
              {
                question: "What kind of data can I train my chatbot on?",
                answer:
                  "You can train your bot on your website pages or blog links, text documents (.txt, .docx, .pdf), and FAQs or product guides. Each chatbot learns from your content and answers questions using that specific context. You can retrain or update data anytime.",
              },
              {
                question: "Is my data private and secure?",
                answer:
                  "Yes. Chatcliqr uses end-to-end encryption for all stored and transmitted data. Your data is never shared or used to train any external AI model. You can delete all your content and chat history anytime directly from your dashboard.",
              },
              {
                question: "Can I white-label Chatcliqr for my own business or agency?",
                answer:
                  "Absolutely. The Pro Plan and Enterprise Plan include white-label options — you can replace Chatcliqr's branding with your own logo, domain, and color scheme. It's perfect for agencies that want to resell AI chatbots under their own brand.",
              },
              {
                question: "What AI model does Chatcliqr use?",
                answer:
                  "Chatcliqr is powered by OpenAI's GPT-5 and optimized smaller variants for faster responses. You get enterprise-grade accuracy and natural conversation flow without the enterprise cost.",
              },
              {
                question: "Can I cancel anytime?",
                answer:
                  "Yes. Chatcliqr is a month-to-month subscription. You can cancel or change plans at any time — no hidden fees or penalties. Your data remains stored securely for 30 days after cancellation.",
              },
              {
                question: "What makes Chatcliqr different from other chatbot platforms?",
                answer:
                  "Most platforms charge ~2–3× more for fewer messages and require complex setup or developer help. Chatcliqr focuses on speed, affordability, and usability — so you can build, train, and launch in minutes, not weeks. You get the power of GPT-5, analytics, and integrations without touching a line of code.",
              },
              {
                question: "Is Chatcliqr suitable for my country or region?",
                answer:
                  "Yes. Chatcliqr works globally and supports all major languages that GPT-5 handles. As long as you have an internet connection, your chatbot works seamlessly on your website or app.",
              },
            ].map((item, idx) => (
              <AccordionItem
                key={idx}
                value={`item-${idx}`}
                className="glass rounded-lg px-6 animate-in fade-in slide-in-from-bottom-4 duration-1000"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <AccordionTrigger className="text-left hover:no-underline">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Final CTA */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto">
          <Card className="glass-strong border-primary/30 shadow-2xl shadow-primary/10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <CardContent className="text-center space-y-8 py-16 px-6">
              <h2 className="text-3xl md:text-5xl font-bold text-balance">
                Your customers are already asking questions. Let Chatcliqr answer instantly.
              </h2>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                <Link href="/signup">
                  <Button size="lg" className="text-base px-8 shadow-lg shadow-primary/25 btn-click">
                    Start 7-Day Free Trial
                  </Button>
                </Link>
              </div>
              <p className="text-sm text-muted-foreground">No credit card required • Cancel anytime</p>
            </CardContent>
          </Card>
        </div>
      </section>

      

      {/* Footer */}
      <footer className="border-t border-border glass">
        <div className="container mx-auto px-4 py-12">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <MessageSquare className="h-5 w-5 text-white" />
                </div>
                <span className="font-bold text-lg">Chatcliqr</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                AI-powered chatbot builder for businesses that want to automate conversations and capture leads.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#features" className="hover:text-foreground transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-foreground transition-colors">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Docs
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Blog
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    About
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Contact
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Terms
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Privacy
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Connect</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    X (Twitter)
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
            © 2025 Chatcliqr — All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

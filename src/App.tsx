import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Heart, 
  Stethoscope, 
  BookOpen, 
  Download, 
  Volume2, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle,
  Info,
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  ChevronRight,
  Activity,
  User,
  ShieldCheck,
  FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { generateEducationMaterial, generateAudio } from "./services/geminiService";
import { PatientData, EducationMaterial } from "./services/geminiService";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

// --- Components ---

const Navbar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'generator', label: 'Generator' },
    { id: 'resources', label: 'Resources' },
    { id: 'contact', label: 'Contact' },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('home')}>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/20">
            <Heart className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900 hidden sm:block">
            Patient<span className="text-primary">Edu</span>AI
          </span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`px-4 py-2 text-sm font-medium transition-colors rounded-lg ${
                activeTab === item.id 
                  ? "bg-primary/10 text-primary" 
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Mobile Nav Toggle */}
        <button className="md:hidden p-2 text-slate-600" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Nav Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden absolute top-16 left-0 w-full bg-white border-b shadow-xl px-4 py-6 flex flex-col gap-4"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
                className={`text-left px-4 py-3 text-lg font-medium rounded-xl ${
                  activeTab === item.id 
                    ? "bg-primary text-white" 
                    : "text-slate-600 bg-slate-50"
                }`}
              >
                {item.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Footer = () => (
  <footer className="bg-slate-900 text-slate-300 py-12">
    <div className="container mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        <div className="col-span-1 md:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Heart className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold text-white">PatientEduAI</span>
          </div>
          <p className="max-w-md text-slate-400 leading-relaxed">
            Empowering patients with personalized, AI-driven healthcare education. 
            Our mission is to bridge the gap between complex medical information and patient understanding.
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Platform</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-primary transition-colors">How it works</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Terms of Service</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Medical Guidelines</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Support</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-primary transition-colors">Help Center</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Contact Us</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Feedback</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Resources</a></li>
          </ul>
        </div>
      </div>
      <Separator className="bg-slate-800 mb-8" />
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
        <p>© 2026 PatientEduAI. All rights reserved.</p>
        <div className="flex items-center gap-2 text-amber-500/80">
          <AlertTriangle className="h-3 w-3" />
          <span>Disclaimer: For educational purposes only. Not medical advice.</span>
        </div>
      </div>
    </div>
  </footer>
);

const Hero = ({ onStart }: { onStart: () => void }) => (
  <section className="relative overflow-hidden pt-20 pb-32">
    <div className="absolute inset-0 -z-10">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
    </div>
    <div className="container mx-auto px-4 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Badge variant="outline" className="mb-6 px-4 py-1 border-primary/20 text-primary bg-primary/5">
          AI-Powered Healthcare Education
        </Badge>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900 mb-6 leading-[1.1]">
          Personalized Health Knowledge <br />
          <span className="text-primary">Tailored to You</span>
        </h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
          Understand your condition, medications, and lifestyle choices with AI-generated 
          materials adapted to your literacy level, culture, and language.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-xl shadow-primary/20" onClick={onStart}>
            Get Started <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full">
            Learn More
          </Button>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
        className="mt-20 relative max-w-5xl mx-auto"
      >
        <div className="rounded-3xl border bg-white shadow-2xl overflow-hidden aspect-video flex items-center justify-center bg-slate-50">
           <div className="text-center p-12">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Activity className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Interactive Patient Dashboard</h3>
              <p className="text-slate-500">Visualizing your health journey with clarity and precision.</p>
           </div>
        </div>
        {/* Decorative elements */}
        <div className="absolute -top-6 -right-6 w-24 h-24 bg-secondary/20 rounded-full blur-2xl" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />
      </motion.div>
    </div>
  </section>
);

const AboutPage = () => (
  <section className="py-20 bg-white">
    <div className="container mx-auto px-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div>
          <h2 className="text-4xl font-bold text-slate-900 mb-6">Bridging the Gap in Patient Understanding</h2>
          <p className="text-lg text-slate-600 mb-8 leading-relaxed">
            Medical jargon can be overwhelming. Studies show that patients often forget up to 80% of what their 
            doctor tells them as soon as they leave the office. 
          </p>
          <div className="space-y-6">
            {[
              { icon: ShieldCheck, title: "Trusted Guidelines", desc: "Our AI is trained on verified medical education frameworks." },
              { icon: User, title: "Patient-Centric", desc: "Content adapts to your specific literacy level and cultural background." },
              { icon: BookOpen, title: "Multi-Modal Learning", desc: "Choose between text, visual infographics, or audio narration." }
            ].map((feature, i) => (
              <div key={i} className="flex gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <feature.icon className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-slate-900">{feature.title}</h4>
                  <p className="text-slate-500">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative">
          <div className="rounded-3xl overflow-hidden shadow-2xl">
            <img 
              src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1000" 
              alt="Healthcare professional" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="absolute -bottom-8 -left-8 glass-card p-6 rounded-2xl max-w-xs">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Live AI Processing</span>
            </div>
            <p className="text-sm font-medium text-slate-900">
              "The explanation was so clear. I finally understand how my medication works."
            </p>
            <p className="text-xs text-slate-500 mt-2">— Sarah J., Patient</p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const ResourcesPage = () => (
  <section className="py-20 bg-slate-50">
    <div className="container mx-auto px-4">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold text-slate-900 mb-4">Educational Resources</h2>
        <p className="text-slate-600 max-w-2xl mx-auto">
          Explore our library of general health guides and tools to help you manage your wellness.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { title: "Medication Safety", category: "Guide", icon: FileText },
          { title: "Chronic Disease Management", category: "Course", icon: BookOpen },
          { title: "Healthy Living Tips", category: "Article", icon: Activity },
          { title: "Understanding Lab Results", category: "Tool", icon: Stethoscope },
          { title: "Nutrition & Diet", category: "Guide", icon: Heart },
          { title: "Mental Health Support", category: "Resource", icon: ShieldCheck }
        ].map((res, i) => (
          <Card key={i} className="group hover:shadow-xl transition-all cursor-pointer border-none shadow-md">
            <CardContent className="p-6">
              <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-colors">
                <res.icon className="h-6 w-6" />
              </div>
              <Badge variant="secondary" className="mb-2">{res.category}</Badge>
              <h4 className="text-xl font-bold text-slate-900 mb-2">{res.title}</h4>
              <p className="text-slate-500 text-sm mb-4">Comprehensive information to help you navigate your health journey with confidence.</p>
              <div className="flex items-center text-primary text-sm font-semibold">
                Read More <ChevronRight className="h-4 w-4 ml-1" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  </section>
);

const ContactPage = () => (
  <section className="py-20 bg-white">
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-4xl font-bold text-slate-900 mb-6">Get in Touch</h2>
            <p className="text-slate-600 mb-8">
              Have questions about the platform or want to provide feedback? We'd love to hear from you.
            </p>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <Phone className="h-5 w-5" />
                </div>
                <span className="text-slate-700">+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <Mail className="h-5 w-5" />
                </div>
                <span className="text-slate-700">support@patienteduai.com</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <MapPin className="h-5 w-5" />
                </div>
                <span className="text-slate-700">123 Health Tech Lane, San Francisco, CA</span>
              </div>
            </div>
          </div>
          <Card className="shadow-2xl border-none">
            <CardHeader>
              <CardTitle>Send a Message</CardTitle>
              <CardDescription>We typically respond within 24 hours.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>First Name</Label>
                  <Input placeholder="John" />
                </div>
                <div className="space-y-2">
                  <Label>Last Name</Label>
                  <Input placeholder="Doe" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" placeholder="john@example.com" />
              </div>
              <div className="space-y-2">
                <Label>Message</Label>
                <textarea 
                  className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="How can we help?"
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full">Send Message</Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  </section>
);

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EducationMaterial | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [formData, setFormData] = useState<PatientData>({
    age: "",
    gender: "",
    condition: "",
    medications: "",
    allergies: "",
    literacy: "Intermediate",
    culturalBackground: "",
    language: "English",
    learningPreference: "Text"
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setAudioUrl(null);
    try {
      const data = await generateEducationMaterial(formData);
      setResult(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleTTS = async () => {
    if (!result) return;
    try {
      const textToRead = `${result.conditionExplanation}. ${result.selfCareGuidance}`;
      const base64 = await generateAudio(textToRead);
      const blob = await (await fetch(`data:audio/mp3;base64,${base64}`)).blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      const audio = new Audio(url);
      audio.play();
    } catch (error) {
      console.error(error);
    }
  };

  const downloadPDF = async () => {
    const element = document.getElementById("education-result");
    if (!element) return;
    const canvas = await html2canvas(element);
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save("patient-education-guide.pdf");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {activeTab === "home" && (
            <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Hero onStart={() => setActiveTab("generator")} />
            </motion.div>
          )}

          {activeTab === "about" && (
            <motion.div key="about" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <AboutPage />
            </motion.div>
          )}

          {activeTab === "resources" && (
            <motion.div key="resources" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ResourcesPage />
            </motion.div>
          )}

          {activeTab === "contact" && (
            <motion.div key="contact" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ContactPage />
            </motion.div>
          )}

          {activeTab === "generator" && (
            <motion.div key="generator" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="container mx-auto px-4 py-12">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                  <h2 className="text-4xl font-bold text-slate-900 mb-4">Education Generator</h2>
                  <p className="text-slate-600">Fill in the patient details below to generate personalized education materials.</p>
                </div>

                <Card className="shadow-xl border-none mb-12">
                  <CardHeader className="bg-primary/5 border-b">
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      Patient Information Form
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-8">
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>Age</Label>
                        <Input 
                          type="number" 
                          placeholder="e.g. 45" 
                          value={formData.age} 
                          onChange={e => setFormData({...formData, age: e.target.value})}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Gender</Label>
                        <Select onValueChange={v => setFormData({...formData, gender: v})} required>
                          <SelectTrigger>
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Diagnosed Health Condition</Label>
                        <Input 
                          placeholder="e.g. Type 2 Diabetes, Hypertension" 
                          value={formData.condition} 
                          onChange={e => setFormData({...formData, condition: e.target.value})}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Current Medications</Label>
                        <Input 
                          placeholder="e.g. Metformin, Lisinopril" 
                          value={formData.medications} 
                          onChange={e => setFormData({...formData, medications: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Allergies</Label>
                        <Input 
                          placeholder="e.g. Penicillin, Peanuts" 
                          value={formData.allergies} 
                          onChange={e => setFormData({...formData, allergies: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Health Literacy Level</Label>
                        <Select defaultValue="Intermediate" onValueChange={(v: any) => setFormData({...formData, literacy: v})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Basic">Basic (Simple language)</SelectItem>
                            <SelectItem value="Intermediate">Intermediate (Standard)</SelectItem>
                            <SelectItem value="Advanced">Advanced (Technical details)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Preferred Language</Label>
                        <Input 
                          placeholder="e.g. English, Spanish" 
                          value={formData.language} 
                          onChange={e => setFormData({...formData, language: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Cultural Background</Label>
                        <Input 
                          placeholder="e.g. Mediterranean, South Asian" 
                          value={formData.culturalBackground} 
                          onChange={e => setFormData({...formData, culturalBackground: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Learning Preference</Label>
                        <Select defaultValue="Text" onValueChange={(v: any) => setFormData({...formData, learningPreference: v})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Text">Text Explanation</SelectItem>
                            <SelectItem value="Visual">Visual Infographic</SelectItem>
                            <SelectItem value="Audio">Audio Narration</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="md:col-span-2 pt-4">
                        <Button type="submit" className="w-full h-12 text-lg" disabled={loading}>
                          {loading ? "Generating Materials..." : "Generate Education Material"}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>

                {loading && (
                  <div className="space-y-6">
                    <Skeleton className="h-[400px] w-full rounded-3xl" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Skeleton className="h-[200px] w-full rounded-2xl" />
                      <Skeleton className="h-[200px] w-full rounded-2xl" />
                    </div>
                  </div>
                )}

                {result && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8"
                  >
                    <div className="flex justify-end gap-3">
                      <Button variant="outline" onClick={handleTTS}>
                        <Volume2 className="mr-2 h-4 w-4" /> Listen
                      </Button>
                      <Button variant="outline" onClick={downloadPDF}>
                        <Download className="mr-2 h-4 w-4" /> Download PDF
                      </Button>
                    </div>

                    <div id="education-result" className="space-y-8 bg-white p-8 md:p-12 rounded-3xl shadow-2xl border">
                      <div className="flex items-center justify-between mb-8">
                        <div>
                          <h3 className="text-3xl font-bold text-slate-900">{formData.condition}</h3>
                          <p className="text-slate-500">Personalized Education Guide</p>
                        </div>
                        <div className="text-right hidden sm:block">
                          <p className="text-sm font-semibold text-primary">PatientEduAI</p>
                          <p className="text-xs text-slate-400">{new Date().toLocaleDateString()}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-10">
                        <section>
                          <h4 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                            <Info className="h-5 w-5 text-primary" /> Understanding Your Condition
                          </h4>
                          <p className="text-slate-600 leading-relaxed bg-slate-50 p-6 rounded-2xl border border-slate-100">
                            {result.conditionExplanation}
                          </p>
                        </section>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <section>
                            <h4 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                              <Stethoscope className="h-5 w-5 text-primary" /> Treatment Options
                            </h4>
                            <ul className="space-y-3">
                              {result.treatments.map((t, i) => (
                                <li key={i} className="flex gap-3 text-slate-600">
                                  <CheckCircle2 className="h-5 w-5 text-secondary flex-shrink-0" />
                                  <span>{t}</span>
                                </li>
                              ))}
                            </ul>
                          </section>
                          <section>
                            <h4 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                              <Activity className="h-5 w-5 text-primary" /> Lifestyle & Diet
                            </h4>
                            <ul className="space-y-3">
                              {result.lifestyleRecommendations.map((l, i) => (
                                <li key={i} className="flex gap-3 text-slate-600">
                                  <div className="h-2 w-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                                  <span>{l}</span>
                                </li>
                              ))}
                            </ul>
                          </section>
                        </div>

                        <Separator />

                        <section className="bg-amber-50 p-8 rounded-3xl border border-amber-100">
                          <h4 className="text-xl font-bold text-amber-900 mb-4 flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-amber-600" /> Medication & Safety
                          </h4>
                          <div className="space-y-4">
                            <div>
                              <p className="font-semibold text-amber-800 mb-1">Instructions:</p>
                              <p className="text-amber-700">{result.medicationInstructions}</p>
                            </div>
                            <div>
                              <p className="font-semibold text-amber-800 mb-1">Side Effects & Precautions:</p>
                              <p className="text-amber-700">{result.sideEffects}</p>
                            </div>
                          </div>
                        </section>

                        <section>
                          <h4 className="text-xl font-bold text-slate-900 mb-6 text-center">{result.infographicData.title}</h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {result.infographicData.points.map((p, i) => (
                              <div key={i} className="bg-white border-2 border-slate-100 p-4 rounded-2xl text-center hover:border-primary/20 transition-colors">
                                <p className="text-2xl font-bold text-primary mb-1">{p.value}%</p>
                                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{p.label}</p>
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="bg-primary/5 p-8 rounded-3xl border border-primary/10">
                          <h4 className="text-xl font-bold text-primary mb-4">Self-Care Guidance</h4>
                          <p className="text-slate-700 leading-relaxed italic">
                            "{result.selfCareGuidance}"
                          </p>
                        </section>

                        <div className="text-center pt-8">
                          <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] mb-2">Medical Disclaimer</p>
                          <p className="text-xs text-slate-500 max-w-2xl mx-auto italic">
                            This information is generated using AI based on general medical guidelines and is for educational purposes only. 
                            It is not a substitute for professional medical advice, diagnosis, or treatment. 
                            Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}

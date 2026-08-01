import { Link } from "wouter";
import { Activity, ShieldCheck, Clock, FileText, ChevronRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function Home() {
  return (
    <div className="flex flex-col w-full overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
        
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              className="flex flex-col gap-6"
              initial="initial"
              animate="animate"
              variants={staggerContainer}
            >
              <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary w-fit text-sm font-medium">
                <Activity className="h-4 w-4" />
                <span>Next-Generation AI Health Companion</span>
              </motion.div>
              
              <motion.h1 variants={fadeInUp} className="text-5xl md:text-6xl lg:text-7xl font-bold font-display tracking-tight text-foreground leading-[1.1]">
                Understand your symptoms. <br className="hidden md:block" />
                <span className="text-primary">Take control.</span>
              </motion.h1>
              
              <motion.p variants={fadeInUp} className="text-lg md:text-xl text-muted-foreground max-w-[600px] leading-relaxed">
                MediSense AI uses advanced predictive models to help you understand your symptoms, assess urgency, and connect with the right specialists in minutes.
              </motion.p>
              
              <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 pt-4">
                <Button asChild size="lg" className="h-14 px-8 text-base shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all rounded-xl">
                  <Link href="/register">Start Free Assessment</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-14 px-8 text-base bg-background/50 backdrop-blur-sm rounded-xl">
                  <Link href="/login">Patient Login</Link>
                </Button>
              </motion.div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative lg:h-[600px] flex items-center justify-center"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-transparent rounded-full blur-3xl" />
              <div className="relative w-full max-w-[500px] aspect-square rounded-3xl overflow-hidden border border-border/50 shadow-2xl bg-card">
                <div className="absolute inset-0 bg-grid-slate-900/[0.04] [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-400/[0.05]" />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-6">
                  <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center mb-4 ring-8 ring-primary/5">
                    <Activity className="h-12 w-12 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold font-display">Analyzing Symptoms...</h3>
                  <div className="w-full space-y-3">
                    <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary w-3/4 animate-pulse rounded-full" />
                    </div>
                    <div className="h-3 w-5/6 bg-muted rounded-full mx-auto" />
                    <div className="h-3 w-4/6 bg-muted rounded-full mx-auto" />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center max-w-[800px] mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">How MediSense Works</h2>
            <p className="text-muted-foreground text-lg">A simple, three-step process to get you the clarity and care you need.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-border -z-10" />
            
            {[
              {
                icon: FileText,
                title: "1. Input Symptoms",
                desc: "Tell us how you're feeling using our intuitive symptom selector."
              },
              {
                icon: Activity,
                title: "2. AI Analysis",
                desc: "Our predictive engine analyzes your symptoms against vast medical databases."
              },
              {
                icon: Clock,
                title: "3. Get Insights",
                desc: "Receive immediate possible conditions, urgency levels, and next steps."
              }
            ].map((step, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="bg-card p-8 rounded-2xl border shadow-sm flex flex-col items-center text-center relative z-10"
              >
                <div className="h-16 w-16 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center mb-6 shadow-md shadow-primary/20">
                  <step.icon className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                <p className="text-muted-foreground">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 border-y bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-border">
            {[
              { num: "50k+", label: "Symptom Checks" },
              { num: "98%", label: "Accuracy Rating" },
              { num: "24/7", label: "Availability" },
              { num: "100+", label: "Specialists" }
            ].map((stat, i) => (
              <div key={i} className="text-center px-4">
                <div className="text-4xl md:text-5xl font-bold font-display text-primary mb-2">{stat.num}</div>
                <div className="text-sm md:text-base text-muted-foreground font-medium uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-primary" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="max-w-[700px] mx-auto text-primary-foreground"
          >
            <h2 className="text-4xl md:text-5xl font-bold font-display mb-6">Ready to take control of your health?</h2>
            <p className="text-primary-foreground/80 text-lg mb-10">Join thousands of users who trust MediSense AI for their preliminary health assessments.</p>
            
            <Button asChild size="lg" variant="secondary" className="h-14 px-10 text-base font-semibold text-primary hover:bg-white rounded-xl shadow-xl">
              <Link href="/register">Create Your Account</Link>
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

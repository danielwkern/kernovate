import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";

// Components
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";

// Pages
import Home from "@/pages/Home";
import Recycling from "@/pages/Recycling";
import SchedulePickup from "@/pages/SchedulePickup";
import AdminDashboard from "@/pages/AdminDashboard";
import Success from "@/pages/Success";
import BEDS from "@/pages/BEDS";
import Donate from "@/pages/Donate";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import Lab from "@/pages/Lab";
import ReferralPortal from "@/pages/ReferralPortal";
import ReferralSuccess from "@/pages/ReferralSuccess";
import PayInvoice, { PayRedirect } from "@/pages/PayInvoice";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import BillingManager from "@/pages/BillingManager";
import Works from "@/pages/Works";
import News from "@/pages/News";
import Bloomington from "@/pages/Bloomington";
import Normal from "@/pages/Normal";
import McLeanCounty from "@/pages/McLeanCounty";
import Services from "@/pages/Services";
import ServicesResidential from "@/pages/ServicesResidential";
import ServicesCommercial from "@/pages/ServicesCommercial";
import Impact from "@/pages/Impact";
import NotFound from "@/pages/not-found";

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  return null;
}

function Router() {
  const [location] = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
      >
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/recycling" component={Recycling} />
          <Route path="/schedule-pickup" component={SchedulePickup} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/success" component={Success} />
          <Route path="/beds" component={BEDS} />
          <Route path="/works" component={Works} />
          <Route path="/donate" component={Donate} />
          <Route path="/about" component={About} />
          <Route path="/contact" component={Contact} />
          <Route path="/lab" component={Lab} />
          <Route path="/referral-portal" component={ReferralPortal} />
          <Route path="/referral-success" component={ReferralSuccess} />
          <Route path="/invoice/:invoiceId" component={PayInvoice} />
          <Route path="/pay/:invoiceId" component={PayRedirect} />
          <Route path="/privacy" component={PrivacyPolicy} />
          <Route path="/news" component={News} />
          <Route path="/admin/billing" component={() => <BillingManager />} />
          <Route path="/bloomington" component={Bloomington} />
          <Route path="/normal" component={Normal} />
          <Route path="/mclean-county" component={McLeanCounty} />
          <Route path="/services/residential" component={ServicesResidential} />
          <Route path="/services/commercial" component={ServicesCommercial} />
          <Route path="/services" component={Services} />
          <Route path="/impact" component={Impact} />
          <Route component={NotFound} />
        </Switch>
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="flex flex-col min-h-screen font-body">
          <ScrollToTop />
          <Navigation />
          <main className="flex-grow">
            <Router />
          </main>
          <Footer />
          <Toaster />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

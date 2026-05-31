import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { useSubmitContact } from "@/hooks/use-contact";
import { insertContactMessageSchema } from "@shared/routes";
import { Loader2, Mail, MapPin, Phone, Clock, Send } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const formSchema = insertContactMessageSchema;
type FormValues = z.infer<typeof formSchema>;

const GREEN = "#5a9e52";
const GOLD = "#D4A845";

const contactRows = [
  {
    icon: Mail,
    label: "Email",
    value: "info@kernovate.com",
    href: "mailto:info@kernovate.com",
  },
  {
    icon: Phone,
    label: "Phone",
    value: "(309) 846-1070",
    href: "tel:+13098461070",
  },
  {
    icon: MapPin,
    label: "Address",
    value: "107 Caroline St, Bloomington, IL 61701",
    href: null,
  },
  {
    icon: Clock,
    label: "Hours",
    value: "Mon–Sat, 9am–6pm",
    href: null,
  },
];

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "10px",
  fontFamily: "monospace",
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  color: "#6a7a8a",
  marginBottom: "6px",
};

const inputStyle: React.CSSProperties = {
  background: "#0A1628",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: "6px",
  color: "#e8ecf0",
  width: "100%",
};

export default function Contact() {
  const { mutate, isPending } = useSubmitContact();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    mutate(data, {
      onSuccess: () => form.reset(),
    });
  };

  return (
    <div className="min-h-screen bg-surface-base pb-24">
      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <div className="bg-surface-base border-b border-white/08 py-14 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <p className="text-[13px] font-mono text-white/35 tracking-widest uppercase mb-5">
              CONTACT // GET IN TOUCH
            </p>
            <h1 className="font-display font-black text-5xl md:text-6xl lg:text-7xl uppercase tracking-tight leading-tight mb-5">
              <span style={{ color: "#e8ecf0" }}>Contact</span>{" "}
              <span style={{ color: "#F5E6C4" }}>Us</span>
            </h1>
            <p className="text-lg leading-relaxed" style={{ color: "#8aa0b8" }}>
              Have questions about recycling, referrals, or how to get involved? We'd love to hear from you.
            </p>
          </motion.div>
        </div>
      </div>

      {/* ── BODY ──────────────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <div className="flex flex-col lg:grid lg:grid-cols-2 gap-12 lg:gap-20">

          {/* ── LEFT: contact info ──────────────────────────────────────────── */}
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest mb-8" style={{ color: "#6a7a8a" }}>
              REACH US
            </p>

            <div className="space-y-7 mb-10">
              {contactRows.map(({ icon: Icon, label, value, href }) => (
                <div key={label} className="flex items-start gap-4">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: `${GREEN}18`, color: GREEN }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-widest mb-1" style={{ color: "#6a7a8a" }}>
                      {label}
                    </p>
                    {href ? (
                      <a
                        href={href}
                        className="text-base font-medium transition-opacity hover:opacity-75"
                        style={{ color: GREEN }}
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="text-base text-white/70">{value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Map */}
            <div
              className="h-64 w-full overflow-hidden"
              style={{
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: "10px",
              }}
            >
              <iframe
                width="100%"
                height="100%"
                id="gmap_canvas"
                src="https://maps.google.com/maps?q=107%20Caroline%20St%20Bloomington%20IL&t=&z=15&ie=UTF8&iwloc=&output=embed"
                frameBorder="0"
                scrolling="no"
                style={{ border: 0 }}
                allowFullScreen
              />
            </div>
          </div>

          {/* ── RIGHT: form ─────────────────────────────────────────────────── */}
          <div
            className="p-8"
            style={{
              background: "#112236",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: "10px",
            }}
          >
            <h3
              className="font-display text-xl mb-7"
              style={{ color: "#e8ecf0", fontWeight: 700 }}
            >
              Send us a Message
            </h3>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <label style={labelStyle}>Name</label>
                      <FormControl>
                        <Input
                          placeholder="Your full name"
                          {...field}
                          className="h-11 focus-visible:ring-0 focus-visible:border-white placeholder:text-white/25"
                          style={inputStyle}
                        />
                      </FormControl>
                      <FormMessage className="text-xs text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <label style={labelStyle}>Email</label>
                      <FormControl>
                        <Input
                          placeholder="Email address"
                          type="email"
                          {...field}
                          className="h-11 focus-visible:ring-0 focus-visible:border-white placeholder:text-white/25"
                          style={inputStyle}
                        />
                      </FormControl>
                      <FormMessage className="text-xs text-red-400" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <label style={labelStyle}>Message</label>
                      <FormControl>
                        <Textarea
                          placeholder="How can we help you?"
                          {...field}
                          className="resize-none p-3 focus-visible:ring-0 focus-visible:border-white placeholder:text-white/25"
                          style={{ ...inputStyle, minHeight: "140px" }}
                        />
                      </FormControl>
                      <FormMessage className="text-xs text-red-400" />
                    </FormItem>
                  )}
                />

                <button
                  type="submit"
                  disabled={isPending}
                  data-testid="button-send-message"
                  className="w-full h-12 font-bold transition-opacity hover:opacity-85 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  style={{
                    background: GOLD,
                    color: "#0d1a26",
                    borderRadius: "6px",
                    fontSize: "14px",
                    letterSpacing: "0.05em",
                  }}
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            </Form>
          </div>

        </div>
      </div>
    </div>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import { Calendar, CheckCircle2, ArrowRight, ArrowLeft } from "lucide-react";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { API_BASE_URL } from "../../config/api";

const AppointmentForm = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    date: "",
    doctorId: "",
    timeSlot: "",
  });
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/patients/doctors`);
        const data = await res.json();
        if (data.status === "success") setDoctors(data.data.doctors || []);
        const session = await fetch("/api/v1/auth/me");
        const sessionData = session.ok ? await session.json() : null;
        setSignedIn(sessionData?.data?.user?.role === "patient");

      } catch (err) {
        console.error("Error fetching initial data:", err);
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (!formData.doctorId || !formData.date) {
      setSlots([]);
      return;
    }
    let cancelled = false;
    setSlotsLoading(true);
    fetch(`/api/v1/availability?doctorId=${encodeURIComponent(formData.doctorId)}&date=${encodeURIComponent(formData.date)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Could not load available times.");
        if (!cancelled) setSlots(data.data.slots || []);
      })
      .catch((error) => { if (!cancelled) { setSlots([]); setBookingError(error.message); } })
      .finally(() => { if (!cancelled) setSlotsLoading(false); });
    return () => { cancelled = true; };
  }, [formData.doctorId, formData.date]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      setBookingError("");
      if (!formData.doctorId) {
        setBookingError("Choose a doctor to continue.");
        return;
      }

      const res = await fetch(`${API_BASE_URL}/api/v1/patients/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId: formData.doctorId,
          date: formData.date,
          timeSlot: formData.timeSlot,
          notes: "",
        }),
      });
      const data = await res.json();
      if (data.status === "success") {
        setIsSuccess(true);
      } else {
        setBookingError(data.message || "Booking failed. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setBookingError("An error occurred during booking. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (!formData.doctorId) {
      setBookingError("Choose an available doctor to continue.");
      return;
    }
    setBookingError("");
    setStep(step + 1);
  };
  const prevStep = () => setStep(step - 1);

  return (
    <section id="appointment" className="py-24 bg-muted/30 relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, black 1px, transparent 0)", backgroundSize: "40px 40px" }} />

      <div className="container mx-auto px-4 max-w-6xl relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 bg-background rounded-[3rem] overflow-hidden shadow-2xl border">
          
          {/* Info Side */}
          <div className="relative p-12 lg:p-20 flex flex-col justify-center bg-primary text-primary-foreground">
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-accent opacity-90" />
            <div className="relative z-10 space-y-8">
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20"
              >
                <Calendar className="w-8 h-8" />
              </motion.div>
              <div className="space-y-4">
                <h2 className="text-4xl md:text-5xl font-bold leading-tight">
                  Schedule Your <br /> Consultation
                </h2>
                <p className="text-primary-foreground/70 text-lg">
                  Get personalized care from top experts. Select your preferred time and department.
                </p>
              </div>

              <div className="space-y-6 pt-8">
                {[
                  { day: "Monday - Friday", time: "8:00 AM - 9:00 PM" },
                  { day: "Saturday", time: "9:00 AM - 6:00 PM" },
                  { day: "Sunday", time: "Closed" },
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-center border-b border-white/10 pb-4">
                    <span className="font-medium">{item.day}</span>
                    <span className="text-sm bg-white/10 px-3 py-1 rounded-full">{item.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="p-12 lg:p-20 bg-card relative min-h-[600px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {!isSuccess ? (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-center gap-4 mb-10">
                    {[1, 2].map((i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all ${step >= i ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}>
                          {i}
                        </div>
                        {i === 1 && <div className={`w-12 h-1 bg-muted rounded-full overflow-hidden`}><div className={`h-full bg-primary transition-all duration-500 ${step > 1 ? "w-full" : "w-0"}`} /></div>}
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {!signedIn ? (
                      <div className="space-y-4 text-center">
                        <p className="text-muted-foreground">Sign in or create a patient account to book securely.</p>
                        <Button type="button" onClick={() => { window.location.href = "/login"; }} className="w-full rounded-2xl py-6">Sign in to book</Button>
                      </div>
                    ) : step === 1 ? (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                      >
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-muted-foreground">Choose a doctor</label>
                          <select required value={formData.doctorId} onChange={(e) => setFormData({ ...formData, doctorId: e.target.value, timeSlot: "" })} className="w-full bg-muted/50 border rounded-2xl py-4 px-4 outline-none focus:ring-2 ring-primary/20">
                            <option value="">Select an available doctor</option>
                            {doctors.map((doctor) => <option key={doctor._id} value={doctor._id}>{doctor.userId?.name} — {doctor.specialization}</option>)}
                          </select>
                          {!doctors.length && <p className="text-sm text-muted-foreground">No approved doctors are accepting bookings yet.</p>}
                        </div>
                        <Button type="button" onClick={nextStep} className="w-full rounded-2xl py-8 text-lg font-bold gap-2">
                          Continue <ArrowRight className="w-5 h-5" />
                        </Button>
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                      >
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-muted-foreground">Select Date</label>
                          <div className="relative group">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            <input
                              type="date"
                              required
                              min={new Date().toISOString().slice(0, 10)}
                              value={formData.date}
                              onChange={(e) => setFormData({ ...formData, date: e.target.value, timeSlot: "" })}
                              className="w-full bg-muted/50 border rounded-2xl py-4 pl-12 pr-4 focus:ring-2 ring-primary/20 outline-none transition-all cursor-pointer"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-muted-foreground">Select time</label>
                          <select required disabled={slotsLoading || !slots.length} value={formData.timeSlot} onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })} className="w-full bg-muted/50 border rounded-2xl py-4 px-4 outline-none focus:ring-2 ring-primary/20 disabled:opacity-60">
                            <option value="">Choose a time</option>
                            {slots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                          </select>
                          {formData.date && !slotsLoading && !slots.length && <p className="text-sm text-muted-foreground">No times are available for this doctor on that date.</p>}
                          {slotsLoading && <p className="text-sm text-muted-foreground">Loading available times…</p>}
                        </div>
                        {bookingError && <p role="alert" className="text-sm text-destructive">{bookingError}</p>}
                        <div className="flex gap-4">
                          <Button type="button" variant="outline" onClick={prevStep} className="w-1/3 rounded-2xl py-8 gap-2 border-2">
                            <ArrowLeft className="w-5 h-5" /> Back
                          </Button>
                          <Button type="submit" disabled={loading} className="w-2/3 rounded-2xl py-8 text-lg font-bold gap-2 shadow-xl shadow-primary/20">
                            {loading ? "Processing..." : "Confirm Booking"} <CheckCircle2 className="w-5 h-5" />
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </form>
                </motion.div>
              ) : (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center space-y-6 py-12"
                >
                  <div className="w-24 h-24 bg-green-100 dark:bg-green-500/20 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                    <CheckCircle2 className="w-12 h-12" />
                  </div>
                  <h3 className="text-3xl font-bold">Appointment Requested</h3>
                  <p className="text-muted-foreground text-lg max-w-sm mx-auto">
                    Your request is with the clinic. You can check its status after signing in.
                  </p>
                  <Button onClick={() => { setIsSuccess(false); setStep(1); setFormData({date:"", doctorId:"", timeSlot:""}) }} className="rounded-full px-10 py-6 text-lg font-bold bg-green-600 hover:bg-green-700 text-white">
                    Book Another
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AppointmentForm;

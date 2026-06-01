import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSubmitBloodRequest } from "@workspace/api-client-react";
import { Droplet, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Form, FormControl, FormField, FormItem, FormMessage, FormLabel } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

const requestSchema = z.object({
  patientName: z.string().min(2, "Patient name must be at least 2 characters"),
  phone: z.string().min(7, "Valid phone number is required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  bloodGroup: z.enum(bloodGroups, { required_error: "Blood group is required" }),
  city: z.string().min(2, "City is required"),
  hospital: z.string().optional(),
  urgency: z.enum(["critical", "urgent", "normal"], { required_error: "Urgency level is required" }),
  message: z.string().optional()
});

export default function BloodRequestForm() {
  const [, setLocation] = useLocation();
  const submitMutation = useSubmitBloodRequest();
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm<z.infer<typeof requestSchema>>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      patientName: "",
      phone: "",
      email: "",
      city: "",
      hospital: "",
      urgency: "normal",
      message: ""
    },
  });

  const onSubmit = (data: z.infer<typeof requestSchema>) => {
    const payload = {
      ...data,
      email: data.email || null,
      hospital: data.hospital || null,
      message: data.message || null
    };

    submitMutation.mutate(
      { data: payload as any },
      {
        onSuccess: () => {
          setIsSuccess(true);
        }
      }
    );
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="bg-card border-b py-4">
          <div className="container mx-auto px-4 flex items-center gap-2 text-primary">
            <Droplet className="w-6 h-6 fill-current" />
            <span className="font-bold text-xl">BloodCenter</span>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full text-center space-y-6">
            <div className="mx-auto w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="w-12 h-12" />
            </div>
            <h1 className="text-3xl font-bold">Request Submitted!</h1>
            <p className="text-lg text-muted-foreground">
              Your blood request has been received. Our team will contact available donors in your area and notify you shortly.
            </p>
            <div className="pt-8">
              <Link href="/search">
                <Button size="lg" className="w-full">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Donor Search
                </Button>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <header className="bg-card border-b py-4 sticky top-0 z-10">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-2 text-primary">
            <Droplet className="w-6 h-6 fill-current" />
            <span className="font-bold text-xl">BloodCenter</span>
          </div>
          <Link href="/search">
            <Button variant="ghost" size="sm" className="hidden sm:flex">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Search
            </Button>
            <Button variant="ghost" size="icon" className="sm:hidden">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <Card className="max-w-2xl mx-auto shadow-lg border-t-4 border-t-primary">
          <CardHeader className="text-center pb-8 pt-8">
            <CardTitle className="text-3xl font-bold">Request Blood</CardTitle>
            <CardDescription className="text-base mt-2">
              Fill out this form to request blood. We'll notify matching donors in your area.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="patientName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Patient Name <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="Full name of patient" {...field} data-testid="input-patient-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="bloodGroup"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Blood Group Needed <span className="text-destructive">*</span></FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-blood-group">
                              <SelectValue placeholder="Select blood group" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {bloodGroups.map(bg => (
                              <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Phone <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="Phone number" type="tel" {...field} data-testid="input-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Email address" type="email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="City where blood is needed" {...field} data-testid="input-city" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="hospital"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hospital (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Hospital name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="urgency"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Urgency Level <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex flex-col space-y-1 md:flex-row md:space-x-4 md:space-y-0"
                        >
                          <FormItem className="flex items-center space-x-3 space-y-0 p-3 border rounded-md cursor-pointer hover:bg-muted/50">
                            <FormControl>
                              <RadioGroupItem value="normal" />
                            </FormControl>
                            <FormLabel className="font-normal cursor-pointer flex-1">
                              Normal (Needed soon)
                            </FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0 p-3 border rounded-md cursor-pointer hover:bg-orange-50">
                            <FormControl>
                              <RadioGroupItem value="urgent" />
                            </FormControl>
                            <FormLabel className="font-normal cursor-pointer flex-1 text-orange-700">
                              Urgent (Needed today)
                            </FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-y-0 p-3 border border-red-200 rounded-md cursor-pointer bg-red-50 hover:bg-red-100">
                            <FormControl>
                              <RadioGroupItem value="critical" className="text-red-600 border-red-600" />
                            </FormControl>
                            <FormLabel className="font-semibold cursor-pointer flex-1 text-red-700">
                              Critical (Emergency)
                            </FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Details (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Any specific requirements or instructions..." 
                          className="resize-none min-h-[100px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="pt-4">
                  <Button 
                    type="submit" 
                    className="w-full h-12 text-lg" 
                    disabled={submitMutation.isPending}
                    data-testid="button-submit"
                  >
                    {submitMutation.isPending ? "Submitting Request..." : "Submit Blood Request"}
                  </Button>
                  <p className="text-center text-xs text-muted-foreground mt-4">
                    By submitting this form, you agree to allow us to share these details with potential donors in our network.
                  </p>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
import { useState } from "react";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRegisterPublicDonor } from "@workspace/api-client-react";
import { Heart, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormMessage, FormLabel } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { PublicNavbar } from "@/components/public-navbar";
import { PublicFooter } from "@/components/public-footer";

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;
const genders = ['male', 'female', 'other'] as const;
const genderLabels: Record<string, string> = { male: 'Male', female: 'Female', other: 'Other' };

const registrationSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  age: z.coerce.number().min(18, "Must be at least 18 years old").max(65, "Must be under 66 years old"),
  gender: z.enum(genders, { required_error: "Gender is required" }),
  bloodGroup: z.enum(bloodGroups, { required_error: "Blood group is required" }),
  phone: z.string().min(7, "Valid phone number is required"),
  email: z.string().email("Invalid email"),
  address: z.string().min(5, "Address is required"),
  city: z.string().min(2, "City is required"),
  lastDonationDate: z.string().optional().or(z.literal("")),
  available: z.boolean().default(true),
});

export default function BecomeDonor() {
  const registerMutation = useRegisterPublicDonor();
  const { toast } = useToast();
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm<z.infer<typeof registrationSchema>>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      fullName: "",
      age: "" as any,
      gender: undefined,
      bloodGroup: undefined,
      phone: "",
      email: "",
      address: "",
      city: "",
      lastDonationDate: "",
      available: true,
    },
  });

  const onSubmit = (data: z.infer<typeof registrationSchema>) => {
    const payload = {
      ...data,
      lastDonationDate: data.lastDonationDate ? new Date(data.lastDonationDate).toISOString() : null
    };

    registerMutation.mutate(
      { data: payload as any },
      {
        onSuccess: () => {
          setIsSuccess(true);
        },
        onError: () => {
          toast({
            title: "Registration failed",
            description: "Something went wrong. Please check your details and try again.",
            variant: "destructive",
          });
        }
      }
    );
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <PublicNavbar />
        <main className="flex-1 flex items-center justify-center p-4 py-16">
          <Card className="max-w-md w-full border-none shadow-lg text-center">
            <CardContent className="pt-12 pb-12 px-6">
              <div className="mx-auto w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-8">
                <CheckCircle2 className="w-12 h-12" />
              </div>
              <h1 className="text-3xl font-bold mb-4">Thank you for registering!</h1>
              <p className="text-lg text-muted-foreground mb-10">
                You're now part of our donor network. Your generosity will help save lives.
              </p>
              <div className="flex flex-col gap-4">
                <Link href="/blood-availability">
                  <Button size="lg" className="w-full h-12 text-lg">
                    Find Blood Availability
                  </Button>
                </Link>
                <Link href="/">
                  <Button size="lg" variant="outline" className="w-full h-12 text-lg">
                    Go Home
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </main>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <PublicNavbar />

      <main className="flex-1 container mx-auto px-4 py-12 max-w-3xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-4 bg-rose-100 rounded-full mb-4">
            <Heart className="w-8 h-8 text-rose-600 fill-rose-600" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-4 text-foreground">Become a Donor</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Register below to join our network of life-savers. Your information will be securely stored and only used for blood donation purposes.
          </p>
        </div>

        <Card className="shadow-lg border-t-4 border-t-rose-500 bg-card">
          <CardHeader className="pb-8 border-b border-border/50">
            <CardTitle className="text-2xl">Registration Form</CardTitle>
            <CardDescription className="text-base">
              Please fill in your details accurately. Fields marked with * are required.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="John Doe" className="h-11" {...field} data-testid="input-fullname" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="age"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Age <span className="text-destructive">*</span></FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="18-65" className="h-11" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="gender"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Gender <span className="text-destructive">*</span></FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-11">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {genders.map(g => (
                                <SelectItem key={g} value={g}>{genderLabels[g]}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="bloodGroup"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Blood Group <span className="text-destructive">*</span></FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-11" data-testid="select-blood-group">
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

                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input type="tel" placeholder="+1 (555) 000-0000" className="h-11" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address <span className="text-destructive">*</span></FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="you@example.com" className="h-11" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2">
                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Address <span className="text-destructive">*</span></FormLabel>
                          <FormControl>
                            <Input placeholder="Street address" className="h-11" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City <span className="text-destructive">*</span></FormLabel>
                        <FormControl>
                          <Input placeholder="City" className="h-11" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-muted/50 rounded-xl border">
                  <FormField
                    control={form.control}
                    name="lastDonationDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Last Donation Date (Optional)</FormLabel>
                        <FormControl>
                          <Input type="date" className="h-11 bg-background" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="available"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border bg-background p-4 h-[76px] mt-0 md:mt-2 space-y-0">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Available to Donate?</FormLabel>
                          <CardDescription>
                            Can we contact you if there is a need?
                          </CardDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="pt-6">
                  <Button 
                    type="submit" 
                    className="w-full h-14 text-lg bg-rose-600 hover:bg-rose-700 font-semibold" 
                    disabled={registerMutation.isPending}
                    data-testid="button-register"
                  >
                    {registerMutation.isPending ? "Registering..." : "Complete Registration"}
                  </Button>
                  <p className="text-center text-sm text-muted-foreground mt-4">
                    By registering, you agree to our terms and conditions.
                  </p>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
      
      <PublicFooter />
    </div>
  );
}

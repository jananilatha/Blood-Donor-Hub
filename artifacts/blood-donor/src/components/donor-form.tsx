import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { DonorInput, DonorInputGender, DonorInputBloodGroup } from "@workspace/api-client-react";

export const donorFormSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  age: z.coerce.number().min(18, "Donor must be at least 18").max(65, "Donor cannot be over 65"),
  gender: z.enum(["male", "female", "other"]),
  bloodGroup: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]),
  phone: z.string().min(7, "Phone number is too short"),
  email: z.string().email("Invalid email address").or(z.literal("")),
  address: z.string().min(5, "Address is required"),
  city: z.string().min(2, "City is required"),
  lastDonationDate: z.string().nullable().optional(),
  available: z.boolean().default(true),
});

export type DonorFormValues = z.infer<typeof donorFormSchema>;

interface DonorFormProps {
  initialValues?: Partial<DonorFormValues>;
  onSubmit: (data: DonorFormValues) => void;
  isSubmitting: boolean;
  submitLabel: string;
}

export function DonorForm({ initialValues, onSubmit, isSubmitting, submitLabel }: DonorFormProps) {
  const form = useForm<DonorFormValues>({
    resolver: zodResolver(donorFormSchema),
    defaultValues: {
      fullName: initialValues?.fullName || "",
      age: initialValues?.age || 18,
      gender: (initialValues?.gender as "male" | "female" | "other") || "male",
      bloodGroup: (initialValues?.bloodGroup as any) || "A+",
      phone: initialValues?.phone || "",
      email: initialValues?.email || "",
      address: initialValues?.address || "",
      city: initialValues?.city || "",
      lastDonationDate: initialValues?.lastDonationDate || "",
      available: initialValues?.available ?? true,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <Label>Full Name</Label>
                <FormControl>
                  <Input placeholder="John Doe" {...field} data-testid="input-fullname" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="age"
            render={({ field }) => (
              <FormItem>
                <Label>Age (18-65)</Label>
                <FormControl>
                  <Input type="number" {...field} data-testid="input-age" />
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
                <Label>Gender</Label>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-gender">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="bloodGroup"
            render={({ field }) => (
              <FormItem>
                <Label>Blood Group</Label>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-bloodgroup">
                      <SelectValue placeholder="Select blood group" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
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
                <Label>Phone Number</Label>
                <FormControl>
                  <Input placeholder="+1 234 567 890" {...field} data-testid="input-phone" />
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
                <Label>Email (Optional)</Label>
                <FormControl>
                  <Input type="email" placeholder="john@example.com" {...field} data-testid="input-email" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <Label>Street Address</Label>
                <FormControl>
                  <Input placeholder="123 Main St" {...field} data-testid="input-address" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <Label>City</Label>
                <FormControl>
                  <Input placeholder="New York" {...field} data-testid="input-city" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="lastDonationDate"
            render={({ field }) => (
              <FormItem>
                <Label>Last Donation Date (Optional)</Label>
                <FormControl>
                  <Input type="date" {...field} value={field.value || ""} data-testid="input-lastdonation" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="available"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border p-4 shadow-sm bg-muted/20">
              <div className="space-y-0.5">
                <Label className="text-base">Available to Donate</Label>
                <div className="text-sm text-muted-foreground">
                  Is this donor currently eligible and available for blood donation?
                </div>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  data-testid="switch-available-form"
                />
              </FormControl>
            </FormItem>
          )}
        />
        
        <div className="flex justify-end pt-4 border-t border-border">
          <Button type="submit" disabled={isSubmitting} data-testid="button-submit-form" size="lg">
            {submitLabel}
          </Button>
        </div>
      </form>
    </Form>
  );
}

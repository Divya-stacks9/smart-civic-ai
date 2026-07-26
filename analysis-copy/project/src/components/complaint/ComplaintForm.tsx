import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Loader2, Send, Save, ImagePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { complaintSchema, type ComplaintForm } from '@/lib/validations';
import { categoryList, categoryIcons } from '@/components/complaint/categories';
import { LocationPicker } from '@/components/complaint/LocationPicker';
import { cn } from '@/lib/utils';

interface ComplaintFormProps {
  defaultValues?: Partial<ComplaintForm>;
  onSubmit: (values: ComplaintForm, file: File | null) => Promise<void> | void;
  submitting?: boolean;
  submitLabel?: string;
  submitIcon?: 'send' | 'save';
}

export function ComplaintForm({
  defaultValues,
  onSubmit,
  submitting = false,
  submitLabel = 'Submit complaint',
  submitIcon = 'send',
}: ComplaintFormProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<ComplaintForm>({
    resolver: zodResolver(complaintSchema),
    defaultValues: {
      title: '',
      category: 'Road Damage',
      description: '',
      address: '',
      latitude: null,
      longitude: null,
      priority: 'Medium',
      ...defaultValues,
    },
  });

  const SubmitIcon = submitIcon === 'save' ? Save : Send;

  return (
    <form onSubmit={handleSubmit((values) => onSubmit(values, selectedFile))} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          placeholder="e.g. Large pothole near the school entrance"
          {...register('title')}
        />
        {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categoryList.map((cat) => {
                    const Icon = categoryIcons[cat];
                    return (
                      <SelectItem key={cat} value={cat}>
                        <span className="flex items-center gap-2">
                          <Icon className="h-4 w-4 text-muted-foreground" />
                          {cat}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            )}
          />
          {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="priority">Priority</Label>
          <Controller
            control={control}
            name="priority"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="priority">
                  <SelectValue placeholder="Select a priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.priority && <p className="text-xs text-destructive">{errors.priority.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          rows={5}
          placeholder="Describe the issue in detail — when you noticed it, how it affects the area, and any safety concerns."
          {...register('description')}
        />
        {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Address / Location</Label>
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="address"
            className="pl-9"
            placeholder="e.g. 123 Maple Avenue, near the bus stop"
            {...register('address')}
          />
        </div>
        {errors.address && <p className="text-xs text-destructive">{errors.address.message}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">Location coordinates</Label>
        <Controller
          control={control}
          name="latitude"
          render={({ field: { value: lat } }) => (
            <Controller
              control={control}
              name="longitude"
              render={({ field: { value: lng } }) => (
                <LocationPicker
                  latitude={lat}
                  longitude={lng}
                  onChange={(newLat, newLng) => {
                    setValue('latitude', newLat, { shouldValidate: true, shouldDirty: true });
                    setValue('longitude', newLng, { shouldValidate: true, shouldDirty: true });
                  }}
                />
              )}
            />
          )}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="photo">Add a photo (optional)</Label>
        <div className="flex flex-col gap-2 rounded-xl border border-dashed border-border/70 bg-background/50 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ImagePlus className="h-4 w-4" />
            <span>{selectedFile ? selectedFile.name : 'PNG, JPG, or WEBP up to 5MB'}</span>
          </div>
          <label className="inline-flex cursor-pointer items-center justify-center rounded-md border border-border bg-background px-3 py-2 text-sm font-medium hover:bg-accent">
            <input
              id="photo"
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              className="sr-only"
              onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
            />
            {selectedFile ? 'Change file' : 'Choose file'}
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button
          type="submit"
          disabled={submitting}
          className={cn('bg-gradient-to-r from-blue-600 to-emerald-500 text-white hover:opacity-90')}
        >
          {submitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <SubmitIcon className="mr-2 h-4 w-4" />
          )}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

import { useState } from 'react';
import { useCreateRegion } from '@/hooks/useRegions';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface CreateRegionFormProps {
  onSuccess?: () => void;
}

export function CreateRegionForm({ onSuccess }: CreateRegionFormProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<{ name?: string; description?: string }>({});

  const createRegion = useCreateRegion();

  const validateForm = (): boolean => {
    const newErrors: { name?: string; description?: string } = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!description.trim()) {
      newErrors.description = 'Description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    createRegion.mutate(
      { name, description },
      {
        onSuccess: () => {
          setName('');
          setDescription('');
          setErrors({});
          onSuccess?.();
        },
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
        placeholder="Enter region name"
      />

      <Input
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        error={errors.description}
        placeholder="Enter region description"
      />

      <Button
        type="submit"
        disabled={createRegion.isPending}
        className="w-full"
      >
        {createRegion.isPending ? 'Creating...' : 'Create Region'}
      </Button>

      {createRegion.isError && (
        <p className="text-red-600 text-sm">
          Error: {createRegion.error?.message}
        </p>
      )}
    </form>
  );
}

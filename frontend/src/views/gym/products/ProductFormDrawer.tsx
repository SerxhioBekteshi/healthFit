import React, { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { ProductImage } from '@/components/products/ProductImage';
import { Alert } from '@/components/ui/Alert';
import { Drawer } from '@/components/ui/Drawer';
import { Select } from '@/components/ui/Select';
import { FormField, fieldInputClass } from '@/components/common/FormField';
import { ImageField } from '@/components/common/ImageField';
import { t } from '@/i18n';
import {
  PREPARED_WARNING,
  productCategoryLabels,
} from '@/utils/constants/product-categories';
import type { GymLocation, Product } from '@gym/shared/types';
import {
  isPreparedCategory,
  productCategories,
  productFormSchema,
  type ProductFormValues,
} from '@gym/shared/validation/products';

interface ProductFormDrawerProps {
  isOpen: boolean;
  product: Product | null;
  locations: GymLocation[];
  defaultLocationId: string;
  isPending: boolean;
  serverError: string | null;
  onSubmit: (values: ProductFormValues) => Promise<void>;
  onClose: () => void;
}

const emptyValues: ProductFormValues = {
  locationId: '',
  name: '',
  category: 'supplement',
  imageUrl: '',
  price: 0,
  stock: 0,
};

export const ProductFormDrawer: React.FC<ProductFormDrawerProps> = ({
  isOpen,
  product,
  locations,
  defaultLocationId,
  isPending,
  serverError,
  onSubmit,
  onClose,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: emptyValues,
  });
  const category = watch('category') ?? 'supplement';
  const prepared = isPreparedCategory(category);

  useEffect(() => {
    if (isOpen) {
      reset(
        product
          ? {
              locationId: product.locationId,
              name: product.name,
              category: product.category,
              imageUrl: product.imageUrl,
              price: product.price,
              stock: product.stock,
            }
          : { ...emptyValues, locationId: defaultLocationId }
      );
    }
  }, [product, defaultLocationId, isOpen, reset]);

  return (
    <Drawer
      isOpen={isOpen}
      title={product ? t('Edit Product') : t('Create Product')}
      description={t('Set the category, photo, price and stock.')}
      onClose={onClose}
      onSubmitClick={handleSubmit(onSubmit)}
      submitLabel={product ? t('Update product') : t('Create product')}
      isPending={isPending}
      serverError={serverError}
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
        <FormField id="productLocation" label={t('Gym location')} error={errors.locationId?.message}>
          <Controller control={control} name="locationId" render={({ field }) => (
            <Select id="productLocation" label={t('Gym location')} hideLabel value={field.value ?? ''}
              options={[{ value: '', label: t('Choose a gym location') },
                ...locations.filter((location) => location.isActive || location.id === product?.locationId)
                  .map((location) => ({ value: location.id, label: location.name }))]}
              onChange={field.onChange} />
          )} />
        </FormField>
        <FormField id="name" label={t('Name')} error={errors.name?.message}>
          <input id="name" className={fieldInputClass} {...register('name')} />
        </FormField>

        <FormField
          id="category"
          label={t('Category')}
          error={errors.category?.message}
        >
          <Controller control={control} name="category" render={({ field }) => (
            <Select id="category" label={t('Category')} hideLabel value={field.value}
              options={productCategories.map((value) => ({ value, label: productCategoryLabels[value] }))}
              onChange={field.onChange} />
          )} />
        </FormField>

        <Controller
          control={control}
          name="imageUrl"
          render={({ field }) => (
            <ImageField
              value={field.value ?? ''}
              onChange={field.onChange}
              preview={
                <ProductImage
                  category={category}
                  imageUrl={field.value ?? ''}
                  className="h-14 w-14"
                />
              }
            />
          )}
        />

        {prepared ? <Alert tone="warning">{t(PREPARED_WARNING)}</Alert> : null}

        <div className="grid grid-cols-2 gap-3">
          <FormField
            id="price"
            label={t('Price')}
            error={errors.price?.message}
          >
            <input
              id="price"
              type="number"
              min={0}
              step="0.01"
              className={fieldInputClass}
              {...register('price', { valueAsNumber: true })}
            />
          </FormField>
          {prepared ? null : (
            <FormField
              id="stock"
              label={t('Stock')}
              error={errors.stock?.message}
            >
              <input
                id="stock"
                type="number"
                min={0}
                className={fieldInputClass}
                {...register('stock', { valueAsNumber: true })}
              />
            </FormField>
          )}
        </div>
      </form>
    </Drawer>
  );
};

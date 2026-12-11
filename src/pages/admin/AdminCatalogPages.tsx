import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { LogoArtwork } from '../../components/LogoArtwork';
import {
  Breadcrumbs,
  Button,
  Dialog,
  Input,
  Label,
  Select,
  StatusLabel,
  Textarea,
} from '../../components/ui/Primitives';
import { EmptyState } from '../../components/ui/Feedback';
import { validateProductDraft } from '../../lib/marketplace';
import { formatCurrency, slugify } from '../../lib/utils';
import type { Category, Collection, LogoProduct, LogoStyle, PublicationStatus } from '../../types/marketplace';

const SVG_PRESETS = [
  'kinetik',
  'monolith',
  'vespera',
  'aurelia',
  'solstice',
  'kanso',
  'vertex',
  'meridian',
  'northstar',
  'nove',
  'roastkiln',
  'helix',
];

export const AdminProductsView: React.FC = () => {
  const { products, categories, deleteProduct, navigate, theme } = useStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && p.categoryId !== categoryFilter) return false;
      if (q && !`${p.title} ${p.style} ${p.tags.join(' ')}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, query, statusFilter, categoryFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
            Product Management
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Manage logo catalog pricing, vector assets, and publication states.
          </p>
        </div>
        <Button variant="accent" size="sm" onClick={() => navigate('/admin/products/new')}>
          <Plus className="w-4 h-4" />
          Add Logo Product
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            aria-label="Search admin products"
            className="pl-10"
          />
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="sm:col-span-3">
          <Select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="sold_exclusive">Sold Exclusive</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No products match your filter"
          description="Clear search criteria or add a new logo to the catalog."
          actionLabel="Add New Logo"
          onAction={() => navigate('/admin/products/new')}
        />
      ) : (
        <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5E5E5] dark:border-[#262624] text-xs text-[#737373]">
                <th className="py-3.5 px-4 font-medium">Logo</th>
                <th className="py-3.5 px-4 font-medium">Category</th>
                <th className="py-3.5 px-4 font-medium text-right">Non-Exclusive</th>
                <th className="py-3.5 px-4 font-medium text-right">Exclusive</th>
                <th className="py-3.5 px-4 font-medium">Status</th>
                <th className="py-3.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5] dark:divide-[#262624] text-sm">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#F8F8F7]/60 dark:hover:bg-[#1E1E1C]/60">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-9 rounded-md bg-[#F8F8F7] dark:bg-[#1E1E1C] border border-[#E5E5E5] dark:border-[#262624] p-1.5 shrink-0">
                        <LogoArtwork svgId={p.svgId} surface={theme} className="w-full h-full" />
                      </div>
                      <div>
                        <p className="font-medium text-[#171717] dark:text-[#F5F5F4]">{p.title}</p>
                        <p className="text-xs text-[#737373]">{p.style}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#737373]">{p.categoryName}</td>
                  <td className="py-3 px-4 text-right font-mono-tabular">
                    {formatCurrency(p.nonExclusivePrice)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-tabular">
                    {formatCurrency(p.exclusivePrice)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusLabel
                      tone={
                        p.status === 'published'
                          ? 'success'
                          : p.status === 'sold_exclusive'
                            ? 'accent'
                            : 'neutral'
                      }
                    >
                      {p.status.replace('_', ' ')}
                    </StatusLabel>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate(`/admin/products/${p.id}/edit`)}
                        aria-label={`Edit ${p.title}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteProduct(p.id)}
                        aria-label={`Delete ${p.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-[#DC2626]" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export const AdminProductEditorView: React.FC<{ productId?: string }> = ({ productId }) => {
  const { products, categories, saveProduct, navigate, theme } = useStore();
  const existing = productId ? products.find((p) => p.id === productId) : undefined;

  const [title, setTitle] = useState(existing?.title || '');
  const [slug, setSlug] = useState(existing?.slug || '');
  const [shortDescription, setShortDescription] = useState(existing?.shortDescription || '');
  const [description, setDescription] = useState(existing?.description || '');
  const [categoryId, setCategoryId] = useState(existing?.categoryId || categories[0]?.id || 'cat-tech');
  const [style, setStyle] = useState<LogoStyle>(existing?.style || 'Geometric Mark');
  const [tagsText, setTagsText] = useState(existing?.tags.join(', ') || 'minimal, vector, modern');
  const [nonExclusivePrice, setNonExclusivePrice] = useState(
    String(existing?.nonExclusivePrice ?? 240)
  );
  const [exclusivePrice, setExclusivePrice] = useState(String(existing?.exclusivePrice ?? 1500));
  const [svgId, setSvgId] = useState(existing?.svgId || 'kinetik');
  const [status, setStatus] = useState<PublicationStatus>(existing?.status || 'published');
  const [featured, setFeatured] = useState(existing?.featured ?? false);
  const [isNewArrival, setIsNewArrival] = useState(existing?.isNewArrival ?? true);
  const [exclusiveAvailable, setExclusiveAvailable] = useState(existing?.exclusiveAvailable ?? true);
  const [nonExclusiveAvailable, setNonExclusiveAvailable] = useState(
    existing?.nonExclusiveAvailable ?? true
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numNonEx = Number(nonExclusivePrice);
    const numEx = Number(exclusivePrice);
    const computedSlug = slugify(slug || title);

    const validation = validateProductDraft({
      title,
      slug: computedSlug,
      shortDescription,
      nonExclusivePrice: numNonEx,
      exclusivePrice: numEx,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const cat = categories.find((c) => c.id === categoryId) || categories[0];
    const nextProduct: LogoProduct = {
      id: existing?.id || `logo-${Date.now()}`,
      title: title.trim(),
      slug: computedSlug,
      shortDescription: shortDescription.trim(),
      description: description.trim() || shortDescription.trim(),
      categoryId: cat.id,
      categoryName: cat.name,
      style,
      tags: tagsText
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      exclusivePrice: numEx,
      nonExclusivePrice: numNonEx,
      exclusiveAvailable: status === 'sold_exclusive' ? false : exclusiveAvailable,
      nonExclusiveAvailable: status === 'sold_exclusive' ? false : nonExclusiveAvailable,
      status,
      featured,
      isNewArrival,
      salesCount: existing?.salesCount ?? 0,
      createdAt: existing?.createdAt || new Date().toISOString(),
      svgId,
      primaryColor: existing?.primaryColor || '#171717',
      secondaryColor: existing?.secondaryColor || '#737373',
      accentColor: existing?.accentColor || '#FA6D45',
      specs: existing?.specs || {
        gridRatio: '1:1 Modular',
        colorSpace: 'CMYK + RGB',
        minPrintSizeMm: 10,
        typographyPairing: 'Plus Jakarta Sans',
        deliverableFormats: ['AI', 'EPS', 'SVG', 'PDF'],
      },
    };

    saveProduct(nextProduct);
    navigate('/admin/products');
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Products', onClick: () => navigate('/admin/products') },
          { label: existing ? `Edit ${existing.title}` : 'Add New Logo' },
        ]}
      />

      <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
        {existing ? `Edit Logo — ${existing.title}` : 'Add New Logo Product'}
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-5 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="prod-title">Logo Title *</Label>
              <Input
                id="prod-title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!existing) setSlug(slugify(e.target.value));
                }}
                placeholder="Vanguard Cube"
              />
              {errors.title && <p className="mt-1 text-xs text-[#DC2626]">{errors.title}</p>}
            </div>
            <div>
              <Label htmlFor="prod-slug">URL Slug *</Label>
              <Input
                id="prod-slug"
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="vanguard-cube"
              />
              {errors.slug && <p className="mt-1 text-xs text-[#DC2626]">{errors.slug}</p>}
            </div>
          </div>

          <div>
            <Label htmlFor="prod-short">Short Description *</Label>
            <Input
              id="prod-short"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="One-line summary shown on product cards"
            />
            {errors.shortDescription && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.shortDescription}</p>
            )}
          </div>

          <div>
            <Label htmlFor="prod-desc">Full Studio Description</Label>
            <Textarea
              id="prod-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the geometric construction, scale resilience, and ideal industries..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="prod-cat">Category</Label>
              <Select
                id="prod-cat"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="prod-style">Logo Style</Label>
              <Select
                id="prod-style"
                value={style}
                onChange={(e) => setStyle(e.target.value as LogoStyle)}
              >
                <option value="Lettermark">Lettermark</option>
                <option value="Wordmark">Wordmark</option>
                <option value="Abstract Symbol">Abstract Symbol</option>
                <option value="Geometric Mark">Geometric Mark</option>
                <option value="Emblem">Emblem</option>
                <option value="Monogram">Monogram</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="prod-status">Publication Status</Label>
              <Select
                id="prod-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as PublicationStatus)}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
                <option value="sold_exclusive">Sold Exclusive</option>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="prod-tags">Tags (comma separated)</Label>
            <Input
              id="prod-tags"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="saas, minimal, geometric"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="prod-nonex">Non-Exclusive Price (USD) *</Label>
              <Input
                id="prod-nonex"
                type="number"
                value={nonExclusivePrice}
                onChange={(e) => setNonExclusivePrice(e.target.value)}
              />
              {errors.nonExclusivePrice && (
                <p className="mt-1 text-xs text-[#DC2626]">{errors.nonExclusivePrice}</p>
              )}
            </div>
            <div>
              <Label htmlFor="prod-ex">Exclusive Price (USD) *</Label>
              <Input
                id="prod-ex"
                type="number"
                value={exclusivePrice}
                onChange={(e) => setExclusivePrice(e.target.value)}
              />
              {errors.exclusivePrice && (
                <p className="mt-1 text-xs text-[#DC2626]">{errors.exclusivePrice}</p>
              )}
            </div>
          </div>

          <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              Featured mark
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isNewArrival}
                onChange={(e) => setIsNewArrival(e.target.checked)}
              />
              New arrival
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={exclusiveAvailable}
                onChange={(e) => setExclusiveAvailable(e.target.checked)}
              />
              Exclusive active
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={nonExclusiveAvailable}
                onChange={(e) => setNonExclusiveAvailable(e.target.checked)}
              />
              Non-exclusive active
            </label>
          </div>
        </div>

        {/* Right: Artwork Preview & R2 Source Upload Boundary */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] p-5 space-y-4">
            <Label htmlFor="prod-artwork">Vector Artwork Preview (R2 Asset)</Label>
            <div className="aspect-[4/3] rounded-lg bg-[#F8F8F7] dark:bg-[#1E1E1C] border border-[#E5E5E5] dark:border-[#262624] flex items-center justify-center p-6">
              <LogoArtwork svgId={svgId} surface={theme} className="w-40 h-28" />
            </div>
            <Select
              id="prod-artwork"
              value={svgId}
              onChange={(e) => setSvgId(e.target.value)}
            >
              {SVG_PRESETS.map((preset) => (
                <option key={preset} value={preset}>
                  Vector Asset: {preset}
                </option>
              ))}
            </Select>
            <p className="text-[11px] text-[#737373]">
              Included archive formats: AI, EPS, SVG, PDF (Cloudflare R2 storage boundary).
            </p>
          </div>

          <div className="flex gap-2">
            <Button type="submit" variant="accent" size="lg" className="flex-1">
              {existing ? 'Save Changes' : 'Publish Logo'}
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate('/admin/products')}>
              Cancel
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export const AdminCategoriesView: React.FC = () => {
  const { categories, products, saveCategory, deleteCategory } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const openModal = (cat?: Category) => {
    setEditing(cat || null);
    setName(cat?.name || '');
    setDescription(cat?.description || '');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    saveCategory({
      id: editing?.id || `cat-${Date.now()}`,
      name: name.trim(),
      slug: slugify(name),
      description: description.trim(),
      featuredOrder: editing?.featuredOrder || categories.length + 1,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
            Category Management
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Organize marketplace industries and landing descriptions.
          </p>
        </div>
        <Button variant="accent" size="sm" onClick={() => openModal()}>
          <Plus className="w-4 h-4" />
          New Category
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <div
              key={cat.id}
              className="p-5 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-semibold text-[#171717] dark:text-[#F5F5F4]">
                    {cat.name}
                  </h2>
                  <span className="text-xs text-[#737373] tabular-nums">{count} logos</span>
                </div>
                <p className="mt-1.5 text-xs text-[#737373] leading-relaxed">{cat.description}</p>
              </div>
              <div className="flex items-center gap-2 pt-3 border-t border-[#E5E5E5] dark:border-[#262624]">
                <Button size="sm" variant="outline" onClick={() => openModal(cat)}>
                  Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={() => deleteCategory(cat.id)}>
                  Delete
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Create Category'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <Label htmlFor="cat-name">Category Name</Label>
            <Input
              id="cat-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Energy & Mobility"
            />
          </div>
          <div>
            <Label htmlFor="cat-desc">Description</Label>
            <Textarea
              id="cat-desc"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Category
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};

export const AdminCollectionsView: React.FC = () => {
  const { collections, products, saveCollection } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Collection | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const openModal = (col?: Collection) => {
    setEditing(col || null);
    setTitle(col?.title || '');
    setDescription(col?.description || '');
    setSelectedIds(col?.productIds || []);
    setModalOpen(true);
  };

  const toggleProductId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    saveCollection({
      id: editing?.id || `col-${Date.now()}`,
      title: title.trim(),
      slug: slugify(title),
      description: description.trim(),
      coverImage: editing?.coverImage,
      productIds: selectedIds,
      curatedBy: 'Julian Vance',
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#171717] dark:text-[#F5F5F4]">
            Collection Management
          </h1>
          <p className="mt-1 text-sm text-[#737373]">
            Curate editorial groupings and assign logo designs to storefront showcases.
          </p>
        </div>
        <Button variant="accent" size="sm" onClick={() => openModal()}>
          <Plus className="w-4 h-4" />
          New Collection
        </Button>
      </div>

      <div className="space-y-4">
        {collections.map((col) => (
          <div
            key={col.id}
            className="p-5 rounded-xl border border-[#E5E5E5] dark:border-[#262624] bg-[#FFFFFF] dark:bg-[#171716] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <h2 className="font-display text-base font-semibold text-[#171717] dark:text-[#F5F5F4]">
                {col.title}
              </h2>
              <p className="mt-1 text-xs text-[#737373] max-w-2xl">{col.description}</p>
              <p className="mt-2 text-xs font-medium text-[#171717] dark:text-[#F5F5F4] tabular-nums">
                {col.productIds.length} assigned logos
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => openModal(col)}>
              Manage Collection
            </Button>
          </div>
        ))}
      </div>

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.title}` : 'Create Collection'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <Label htmlFor="col-title">Collection Title</Label>
            <Input
              id="col-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="col-desc">Description</Label>
            <Textarea
              id="col-desc"
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div>
            <Label>Select Logos ({selectedIds.length} selected)</Label>
            <div className="max-h-44 overflow-y-auto rounded-lg border border-[#E5E5E5] dark:border-[#262624] p-2.5 space-y-1.5">
              {products.map((p) => (
                <label key={p.id} className="flex items-center gap-2.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(p.id)}
                    onChange={() => toggleProductId(p.id)}
                  />
                  <span className="font-medium">{p.title}</span>
                  <span className="text-[#737373]">({p.categoryName})</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Collection
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShoppingCart,
  MessageCircle,
  Truck,
  Heart,
  Smartphone,
} from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { Header } from "@/components/Header";
import { CartDrawer } from "@/components/CartDrawer";
import { PriceStamp } from "@/components/PriceStamp";
import { AddToCartNotification } from "@/components/AddToCartNotification";
import { AdminEditLink } from "@/components/AdminEditLink";
import { formatCurrency } from "@/lib/utils";
import { getDiscountedPrice } from "@/lib/pricing";
import type { Product, ProductVariant } from "@/lib/types";

interface ProductDetail extends Product {
  variants: ProductVariant[];
}

interface Props {
  params: Promise<{ slug: string }>;
}

export default function ProductDetailPage({ params: paramsPromise }: Props) {
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [slug, setSlug] = useState<string>("");

  const { addItem } = useCart();
  const { whatsappNumber } = useSiteSettings();

  useEffect(() => {
    (async () => {
      const params = await paramsPromise;
      setSlug(params.slug);
    })();
  }, [paramsPromise]);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!slug) return;
      setIsLoading(true);
      try {
        const response = await fetch(`/api/products/${slug}`);
        const result = await response.json();

        if (result.success) {
          const productData = result.data;
          setProduct(productData);
          if (productData.variants.length > 0) {
            setSelectedVariant(productData.variants[0]);
          }
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  const handleAddToCart = () => {
    if (selectedVariant) {
      const price = getDiscountedPrice(selectedVariant.price, product?.discount_percent);
      addItem(selectedVariant.id, quantity, price);
      setAddedToCart(true);
      setShowNotification(true);
      setTimeout(() => setAddedToCart(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <>
        <Header onCartClick={() => setIsCartOpen(true)} />
        <main className="min-h-screen bg-cream-50 flex items-center justify-center">
          <p className="text-ink-500 text-lg">Cargando...</p>
        </main>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Header onCartClick={() => setIsCartOpen(true)} />
        <main className="min-h-screen bg-cream-50 flex items-center justify-center">
          <div className="text-center">
            <p className="text-ink-500 text-lg mb-4">Producto no encontrado</p>
            <Link href="/catalog" className="text-lime-500 hover:text-lime-600 font-semibold">
              Volver al catálogo
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header onCartClick={() => setIsCartOpen(true)} />

      <main className="min-h-screen bg-cream-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Breadcrumb */}
          <div className="mb-8">
            <Link href="/catalog" className="flex items-center gap-1 text-lime-500 hover:text-lime-600 font-semibold w-fit">
              <ArrowLeft size={16} /> Volver al catálogo
            </Link>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Imagen */}
            <div className="bg-white rounded-lg overflow-hidden flex items-center justify-center min-h-72 sm:min-h-96 md:sticky md:top-24 relative self-start aspect-square">
              <AdminEditLink
                href={`/admin/products/${product.id}`}
                className="absolute top-3 right-3"
              />
              {!!product.discount_percent && (
                <div className="absolute top-3 left-3 bg-danger text-white text-sm font-black px-3 py-1.5 rounded-full pointer-events-none z-10">
                  -{product.discount_percent}%
                </div>
              )}
              {(() => {
                const mediaUrl = selectedVariant?.image_url || product.image_url;
                const mediaType = selectedVariant?.image_url
                  ? selectedVariant.media_type
                  : product.media_type;
                if (!mediaUrl) {
                  return <ShoppingCart size={64} className="text-lime-400" />;
                }
                return mediaType === "video" ? (
                  <video
                    src={mediaUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={mediaUrl}
                    alt={product.name}
                    className="w-full h-full object-contain"
                  />
                );
              })()}
            </div>

            {/* Detalles */}
            <div className="space-y-6">
              {/* Marca */}
              {product.brand && (
                <div className="text-xs font-semibold text-ink-500 uppercase tracking-wider">
                  {product.brand.name}
                </div>
              )}

              {/* Nombre */}
              <h1 className="font-display text-4xl font-black text-forest-900">
                {product.name}
              </h1>

              {/* Descripción */}
              {product.description && (
                <p className="text-ink-500 text-lg leading-relaxed">
                  {product.description}
                </p>
              )}

              {/* Precio y stock */}
              <div className="border-t border-b border-ink-200 py-6">
                {selectedVariant && (
                  <>
                    <div className="mb-4">
                      <PriceStamp
                        price={getDiscountedPrice(selectedVariant.price, product.discount_percent)}
                        discountPercent={product.discount_percent || undefined}
                        originalPrice={product.discount_percent ? selectedVariant.price : undefined}
                      />
                    </div>

                    <div className={`flex items-center gap-2 text-sm font-semibold ${
                      selectedVariant.stock > 5
                        ? "text-success"
                        : selectedVariant.stock > 0
                          ? "text-warning"
                          : "text-danger"
                    }`}>
                      {selectedVariant.stock > 5 ? (
                        <>
                          <CheckCircle2 size={16} /> En stock
                        </>
                      ) : selectedVariant.stock > 0 ? (
                        <>
                          <AlertTriangle size={16} /> Solo {selectedVariant.stock} disponibles
                        </>
                      ) : (
                        <>
                          <XCircle size={16} /> Agotado
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Variantes */}
              {product.variants.length > 0 && (
                <div>
                  <label className="block text-sm font-semibold text-forest-900 mb-3">
                    Presentación
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {product.variants.map((variant) => (
                      <button
                        key={variant.id}
                        onClick={() => setSelectedVariant(variant)}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          selectedVariant?.id === variant.id
                            ? "border-lime-500 bg-lime-50"
                            : "border-ink-200 bg-white hover:border-ink-300"
                        } ${variant.stock === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
                        disabled={variant.stock === 0}
                      >
                        <div className="font-semibold text-forest-900">
                          {variant.name}
                        </div>
                        <div className="text-sm text-ink-500 mt-1">
                          {formatCurrency(getDiscountedPrice(variant.price, product.discount_percent))}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Cantidad */}
              <div>
                <label className="block text-sm font-semibold text-forest-900 mb-3">
                  Cantidad
                </label>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center bg-ink-200 text-ink-900 rounded-lg hover:bg-ink-300 text-xl font-bold"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                    className="input-base w-20 text-center text-lg font-semibold"
                  />
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 flex items-center justify-center bg-ink-200 text-ink-900 rounded-lg hover:bg-ink-300 text-xl font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Botones de compra */}
              <div className="space-y-3 pt-4">
                <button
                  onClick={handleAddToCart}
                  disabled={!selectedVariant || selectedVariant.stock === 0}
                  className={`btn-primary w-full text-lg py-4 flex items-center justify-center gap-2 ${
                    selectedVariant?.stock === 0
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                >
                  {addedToCart ? (
                    <>
                      <CheckCircle2 size={20} /> Agregado al carrito
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={20} /> Agregar al carrito
                    </>
                  )}
                </button>

                {whatsappNumber && (
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=Hola! Quiero comprar: ${product.name} - ${selectedVariant?.name || ''}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <button className="btn-secondary w-full text-lg py-4 flex items-center justify-center gap-2">
                      <MessageCircle size={20} /> Comprar por WhatsApp
                    </button>
                  </a>
                )}

                <button
                  onClick={() => setIsCartOpen(true)}
                  className="btn-tertiary w-full text-lg py-4"
                >
                  Ver carrito
                </button>
              </div>

              {/* Info adicional */}
              <div className="space-y-3 text-sm text-ink-500 bg-lime-50 p-4 rounded-lg">
                <p className="flex items-center gap-2">
                  <Truck size={16} /> Envíos a todo el país
                </p>
                <p className="flex items-center gap-2">
                  <Heart size={16} /> Marcas premium garantizadas
                </p>
                <p className="flex items-center gap-2">
                  <Smartphone size={16} /> Soporte por WhatsApp
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      <AddToCartNotification
        productName={product?.name || "Producto"}
        quantity={quantity}
        isVisible={showNotification}
        onClose={() => setShowNotification(false)}
      />
    </>
  );
}

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Star, Minus, Plus, ShoppingBag, ChevronDown,
  ShieldCheck, Leaf, Droplet, CheckCircle, Heart, Share2,
  MapPin, Play, X, Check
} from 'lucide-react';

import { products } from '../data';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // CONTEXTS
  const { addToCart, setIsCartOpen } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();

  // SAFE PRODUCT FIND
  const product = products.find(p => String(p.id) === String(id));

  const relatedProducts = products.filter(p => String(p.id) !== String(id)).slice(0, 4);

  const upsellProduct =
    products.find(p => String(p.id) !== String(id)) ||
    products[0] ||
    {};

  // SAFE IMAGES
  const productImages =
    product?.images && product.images.length > 0
      ? product.images
      : [product?.image].filter(Boolean);

  // SCROLL TOP
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [id]);

  // STATES
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [openAccordion, setOpenAccordion] = useState('desc');
  const [pincode, setPincode] = useState('');
  const [deliveryMsg, setDeliveryMsg] = useState('');
  const [showVideo, setShowVideo] = useState(false);
  const [upsellSelected, setUpsellSelected] = useState(false);
  const [zoomStyle, setZoomStyle] = useState({ display: 'none' });
  const [toastMsg, setToastMsg] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <h2 className="text-2xl font-bold uppercase tracking-widest">
          Product Not Found
        </h2>
        <Link
          to="/view-all"
          className="bg-black text-white px-8 py-3 text-xs font-bold uppercase tracking-widest rounded-sm"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  // CALCULATIONS
  const shippingThreshold = 999;
  const mainTotal = product.price * qty;
  const upsellTotal = upsellSelected ? (upsellProduct.price || 0) : 0;
  const finalTotal = mainTotal + upsellTotal;

  const progress = Math.min(
    (Number(finalTotal) / shippingThreshold) * 100,
    100
  );

  // TOAST
  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // PINCODE CHECK
  const checkPincode = () => {
    if (pincode.length === 6) {
      setDeliveryMsg("Delivery available! Est: 3-5 Days");
    } else {
      setDeliveryMsg("Please enter a valid 6-digit pincode");
    }
  };

  // ZOOM
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setZoomStyle({
      display: 'block',
      backgroundPosition: `${x}% ${y}%`,
      backgroundImage: `url(${productImages[activeImg]})`
    });
  };

  // ADD TO CART
  const handleAddToCart = () => {
    addToCart(product, qty);
    if (upsellSelected && upsellProduct?.id) {
      addToCart(upsellProduct, 1);
    }
    showToast("Added to Cart successfully!");
    setIsCartOpen(true);
  };

  // WISHLIST
  const handleToggleWishlist = () => {
    const already = isInWishlist(product.id);
    toggleWishlist(product);
    showToast(
      already ? "Removed from Wishlist" : "Added to Wishlist"
    );
  };

  // REVIEW CLICK
  const handleWriteReviewClick = () => {
    if (user) {
      setShowReviewModal(true);
    } else {
      navigate('/login', { state: { from: location.pathname } });
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    setShowReviewModal(false);
    showToast("Review submitted successfully! Pending approval.");
  };

  return (
    <div className="bg-white font-sans text-gray-900 pb-20 md:pb-0 relative">

      {/* TOAST */}
      {toastMsg && (
        <div className="fixed top-24 right-6 bg-black text-white px-6 py-3 rounded-sm shadow-xl z-[200] flex items-center gap-3">
          <Check size={16} className="text-green-400" />
          <span className="text-sm font-bold uppercase tracking-wide">
            {toastMsg}
          </span>
        </div>
      )}

      {/* CONTENT */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-6 md:mt-6">

        {/* BREADCRUMB */}
        <div className="text-xs text-gray-500 mb-6 uppercase tracking-widest flex items-center gap-2 flex-wrap">
          <Link to="/" className="hover:text-black">Home</Link> /
          <span className="text-black font-bold border-b border-black pb-0.5">
            {product.name}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 items-start">

          {/* LEFT */}
          <div className="lg:sticky lg:top-24 z-10">
            <div className="flex flex-col-reverse md:flex-row gap-4">

              {/* THUMBS */}
              <div className="flex md:flex-col m-4 gap-3 overflow-x-auto md:overflow-visible w-full md:w-20 flex-shrink-0 hide-scrollbar py-1">
                {productImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`w-16 h-16 md:w-20 md:h-20 border rounded-sm overflow-hidden flex-shrink-0 transition-all duration-300 ${
                      activeImg === i
                        ? 'border-black ring-1 ring-black opacity-100 scale-95'
                        : 'border-gray-200 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      className="w-full h-full object-cover mix-blend-multiply"
                      alt=""
                    />
                  </button>
                ))}
              </div>

              {/* MAIN IMAGE */}
              <div
                className="flex-1 bg-[#F9F9F9] rounded-sm relative group aspect-[4/5] md:h-[550px] flex items-center justify-center overflow-hidden cursor-crosshair"
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setZoomStyle({ display: 'none' })}
              >
                <img
                  src={productImages[activeImg]}
                  alt={product.name}
                  className="max-h-full max-w-full object-contain mix-blend-multiply p-8"
                />

                <div
                  className="absolute inset-0 pointer-events-none bg-no-repeat bg-[length:200%] z-20"
                  style={{
                    ...zoomStyle,
                    opacity: zoomStyle.display === 'block' ? 1 : 0
                  }}
                />
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div className="flex flex-col gap-6">

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold tracking-tight text-gray-900">
              {product.title || product.name}
            </h1>

            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <div className="flex items-center border border-gray-300 rounded-sm w-full sm:w-36 justify-between px-4 h-14 bg-[#FBFBFB]">
                <button onClick={() => setQty(Math.max(1, qty - 1))}>
                  <Minus size={16} />
                </button>
                <span className="font-bold text-sm">{qty}</span>
                <button onClick={() => setQty(qty + 1)}>
                  <Plus size={16} />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className="flex-1 bg-black text-white h-14 font-bold uppercase tracking-[0.2em] hover:bg-[#C5A059] transition-all duration-300 shadow-lg flex justify-center items-center gap-3 text-xs md:text-sm rounded-sm"
              >
                <ShoppingBag size={18} />
                Add To Bag • ₹{finalTotal}
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

// SUB COMPONENTS

const FeatureIcon = ({ icon, label }) => (
  <div className="flex flex-col items-center justify-center gap-3 p-5 border border-gray-100 rounded-sm bg-[#FBFBFB]">
    <span className="text-[#C5A059]">{icon}</span>
    <span className="text-[10px] uppercase font-bold tracking-widest text-gray-600 text-center">
      {label}
    </span>
  </div>
);

const Accordion = ({ title, isOpen, onClick, children }) => (
  <div className="border-b border-gray-100 last:border-0">
    <button
      onClick={onClick}
      className="w-full flex justify-between items-center py-5 text-left group"
    >
      <span className="font-bold uppercase text-xs tracking-[0.2em] text-gray-900 group-hover:text-[#C5A059] transition-colors">
        {title}
      </span>

      <ChevronDown
        size={18}
        className={`text-gray-400 transition-transform duration-300 ${
          isOpen ? 'rotate-180' : ''
        }`}
      />
    </button>

    <div
      className={`overflow-hidden transition-all duration-300 ${
        isOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
      }`}
    >
      {children}
    </div>
  </div>
);

export default ProductDetails;
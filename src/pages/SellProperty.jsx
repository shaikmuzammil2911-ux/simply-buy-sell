import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Building2,
  Home,
  MapPin,
  CheckCircle2,
  Upload,
  X,
  FileCheck2,
  ArrowRight,
  ShieldCheck,
  DollarSign,
  Tag,
  Phone,
  User,
  Compass,
  Maximize2,
  Layers,
  Info,
  Calendar,
  Check,
  Plus
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { amaravatiVillages } from '../data/mockData';
import SearchableSelect from '../components/SearchableSelect';
import {
  PROPERTY_TYPES,
  getStates,
  getDistricts,
  getConstituencies,
  getLocalities
} from '../data/locationData';

export default function SellProperty() {
  const { addProperty, showToast } = useApp();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Category switcher tabs
  const categoryTabs = [
    { id: 'lps_plots', label: 'Amaravathi LPS Plots' },
    { id: '2nd_pooling', label: '2nd Pooling Lands' },
    { id: 'ravela_airport', label: 'Near Ravela Airport / Amaravathi Lands' },
    { id: 'apartments', label: 'Apartment Flats' },
    { id: 'houses', label: 'Individual Houses' },
    { id: 'open_plots', label: 'Open Plots' },
    { id: 'commercial', label: 'Commercial Properties' },
    { id: 'agricultural', label: 'Agricultural Lands' },
  ];
  const [activeTab, setActiveTab] = useState('lps_plots');

  // Form State (Cascading Location + Category Specific Details)
  const [formData, setFormData] = useState({
    name: '',
    contactNumber: '',
    state: 'Andhra Pradesh',
    district: 'Guntur',
    constituency: 'Tadikonda (Amaravati)',
    locationType: 'Rural', // 'Urban' | 'Rural'
    locality: 'Thullur',
    plotCode: '',
    plotType: 'Residential', // Residential | Commercial
    village: 'Thullur',

    // Apartment / House / Commercial fields
    bedrooms: '2 BHK',
    bathrooms: '2',
    floorNumber: '',
    furnishing: 'Semi-Furnished',
    houseType: 'Independent House',
    commercialType: 'Commercial Plot',
    totalPriceDirect: '',

    // Road 1
    road1Facing: 'East',
    road1Width: '18 Meters',

    // Road 2 (Optional)
    road2Facing: '',
    road2Width: '',

    // Road 3 (Optional)
    road3Facing: '',
    road3Width: '',

    // Measurements & Price
    totalAreaSqYds: '',
    pricePerSqYd: '',
    agreementTime: '20-30 Days',
    saleType: 'Resale', // First Sale | Resale
    postedBy: 'Owner', // Owner | Guardian | Agent
    additionalDetails: '',
    uploadedImages: []
  });

  // Cascading Location Options for Sell Form
  const stateOptions = getStates();
  const districtOptions = getDistricts(formData.state);
  const constituencyOptions = getConstituencies(formData.state, formData.district);
  const localityOptions = getLocalities(
    formData.state,
    formData.district,
    formData.constituency,
    formData.locationType
  );

  const handleStateSelect = (newState) => {
    const dists = getDistricts(newState);
    const nextDist = dists[0] || '';
    const consts = getConstituencies(newState, nextDist);
    const nextConst = consts[0] || '';
    const locs = getLocalities(newState, nextDist, nextConst, formData.locationType);
    const nextLoc = locs[0] || '';
    setFormData((prev) => ({
      ...prev,
      state: newState,
      district: nextDist,
      constituency: nextConst,
      locality: nextLoc,
      village: nextLoc,
    }));
  };

  const handleDistrictSelect = (newDist) => {
    const consts = getConstituencies(formData.state, newDist);
    const nextConst = consts[0] || '';
    const locs = getLocalities(formData.state, newDist, nextConst, formData.locationType);
    const nextLoc = locs[0] || '';
    setFormData((prev) => ({
      ...prev,
      district: newDist,
      constituency: nextConst,
      locality: nextLoc,
      village: nextLoc,
    }));
  };

  const handleConstituencySelect = (newConst) => {
    const locs = getLocalities(formData.state, formData.district, newConst, formData.locationType);
    const nextLoc = locs[0] || '';
    setFormData((prev) => ({
      ...prev,
      constituency: newConst,
      locality: nextLoc,
      village: nextLoc,
    }));
  };

  const handleLocationTypeSelect = (newType) => {
    const locs = getLocalities(formData.state, formData.district, formData.constituency, newType);
    const nextLoc = locs[0] || '';
    setFormData((prev) => ({
      ...prev,
      locationType: newType,
      locality: nextLoc,
      village: nextLoc,
    }));
  };

  const handleLocalitySelect = (newLoc) => {
    setFormData((prev) => ({
      ...prev,
      locality: newLoc,
      village: newLoc,
    }));
  };

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedPropertyId, setSubmittedPropertyId] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // Dynamic Total Price Calculation
  const calculatedTotalPrice = React.useMemo(() => {
    const isDirectPriceCat =
      activeTab === 'apartments' ||
      activeTab === 'houses' ||
      activeTab === 'commercial' ||
      activeTab === 'agricultural';
    const total = isDirectPriceCat
      ? parseFloat(formData.totalPriceDirect) || 0
      : (parseFloat(formData.totalAreaSqYds) || 0) * (parseFloat(formData.pricePerSqYd) || 0);
    if (!total) return null;
    if (total >= 10000000) {
      return `₹${(total / 10000000).toFixed(2)} Crores (₹${total.toLocaleString('en-IN')})`;
    }
    return `₹${(total / 100000).toFixed(2)} Lakhs (₹${total.toLocaleString('en-IN')})`;
  }, [activeTab, formData.totalAreaSqYds, formData.pricePerSqYd, formData.totalPriceDirect]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Image Upload handler
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          uploadedImages: [...prev.uploadedImages, reader.result]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeUploadedImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      uploadedImages: prev.uploadedImages.filter((_, i) => i !== index)
    }));
  };

  // Form Submit Handler
  const handleSubmit = (e) => {
    e.preventDefault();

    const isDirectPriceCat =
      activeTab === 'apartments' ||
      activeTab === 'houses' ||
      activeTab === 'commercial' ||
      activeTab === 'agricultural';

    if (!formData.name || !formData.contactNumber || !formData.plotCode || !formData.totalAreaSqYds) {
      alert('Please fill all mandatory fields marked with an asterisk (*).');
      return;
    }
    if (isDirectPriceCat && !formData.totalPriceDirect) {
      alert('Please enter the Expected Total Price (*).');
      return;
    }
    if (!isDirectPriceCat && !formData.pricePerSqYd) {
      alert('Please enter the Expecting Price per Sq.Yd (*).');
      return;
    }

    const area = parseFloat(formData.totalAreaSqYds) || 200;
    const totalPrice = isDirectPriceCat
      ? parseFloat(formData.totalPriceDirect) || 5000000
      : area * (parseFloat(formData.pricePerSqYd) || 28000);
    const rate = isDirectPriceCat
      ? Math.round(totalPrice / area)
      : parseFloat(formData.pricePerSqYd) || 28000;
    const newId = `SBS-PLOT-${Date.now().toString().slice(-6)}`;

    const priceDisplay =
      totalPrice >= 10000000
        ? `₹${(totalPrice / 10000000).toFixed(2)} Cr`
        : `₹${(totalPrice / 100000).toFixed(2)} L`;

    const selectedLocalityName = formData.locality || formData.village || 'Thullur';
    const isAptOrHouse = activeTab === 'apartments' || activeTab === 'houses';
    const categoryLabel =
      activeTab === 'apartments'
        ? 'Apartment Flat'
        : activeTab === 'houses'
        ? formData.houseType || 'Individual House'
        : activeTab === 'open_plots'
        ? 'Open Plot'
        : activeTab === 'commercial'
        ? formData.commercialType || 'Commercial Property'
        : activeTab === 'agricultural'
        ? 'Agricultural Land'
        : `${formData.plotType} Plot`;

    const areaUnit = activeTab === 'apartments' ? 'sq.ft' : activeTab === 'agricultural' ? 'Acres/Cents' : 'sq.yd';

    // Create property object matching AppContext & BuyProperty schema so it appears automatically in Buy with all filters
    const newProperty = {
      id: newId,
      plotCode: formData.plotCode,
      apcrdaPlotCode: formData.plotCode,
      title: isAptOrHouse
        ? `${formData.bedrooms} ${categoryLabel} (${area} ${areaUnit}) | ${selectedLocalityName}`
        : `${area} ${areaUnit} ${categoryLabel} | ${selectedLocalityName}`,
      category: categoryLabel,
      propertyCategory: activeTab,
      type:
        activeTab === 'apartments'
          ? 'Flats'
          : activeTab === 'houses'
          ? 'Houses'
          : activeTab === 'open_plots'
          ? 'Open Plots'
          : 'Plots',
      state: formData.state,
      district: formData.district,
      constituency: formData.constituency,
      locationType: formData.locationType,
      localityName: selectedLocalityName,
      village: selectedLocalityName,
      locality: `${selectedLocalityName}, ${formData.constituency}, ${formData.district}`,
      plotSizeSqYd: area,
      extentSqYds: area,
      area: `${area} ${areaUnit}`,
      price: totalPrice,
      priceDisplay,
      pricePerSqYd: rate,
      facing: formData.road1Facing,
      roadWidth: activeTab === 'apartments' ? undefined : formData.road1Width,
      cornerPlot: !isAptOrHouse && Boolean(formData.road2Facing),
      bedrooms: isAptOrHouse ? formData.bedrooms : undefined,
      bathrooms: isAptOrHouse ? formData.bathrooms : undefined,
      floorNumber: isAptOrHouse ? formData.floorNumber : undefined,
      furnishing: activeTab === 'apartments' ? formData.furnishing : undefined,
      houseType: activeTab === 'houses' ? formData.houseType : undefined,
      commercialType: activeTab === 'commercial' ? formData.commercialType : undefined,
      saleType: formData.saleType,
      agreementTime: formData.agreementTime,
      postedBy: formData.postedBy,
      ownerName: formData.name,
      ownerPhone: formData.contactNumber,
      description:
        formData.additionalDetails ||
        `Verified ${categoryLabel} in ${selectedLocalityName} (${formData.constituency}, ${formData.locationType}), ${formData.district}. Clear title and immediate agreement available.`,
      verified: true,
      status: 'Available',
      images: formData.uploadedImages.length > 0 ? formData.uploadedImages : [
        'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1592595896551-12b371d546d5?auto=format&fit=crop&w=1000&q=80'
      ],
      lat: 16.5412,
      lng: 80.4721
    };

    // Save to AppContext (automatically persists and shows in Buy page)
    if (addProperty) {
      addProperty(newProperty);
    }

    setSubmittedPropertyId(newId);
    setIsSubmitted(true);
    showToast('Listing Live!', `Property ${formData.plotCode} has been published to the Buy section.`, 'success');
  };

  return (
    <div className="w-full bg-slate-50 min-h-screen pb-16">
      {/* 1. TOP HEADER BANNER (Matching image copy 9) */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white py-8 px-4 sm:px-6 lg:px-8 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-amber-300 text-xs font-bold uppercase tracking-wider mb-2 border border-white/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Amaravati Land & Plot Marketplace</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Buy / Sell Property
            </h1>
            <p className="text-blue-100 text-sm sm:text-base mt-1 max-w-xl">
              List your property or find the right one with trust and transparency.
            </p>
          </div>

          {/* Quick Mode Toggle Switch */}
          <div className="flex items-center gap-2 bg-blue-900/60 p-1.5 rounded-2xl border border-white/20 shrink-0">
            <Link
              to="/buy"
              className="px-5 py-2.5 rounded-xl text-white hover:bg-white/10 font-bold text-sm transition-all flex items-center gap-2"
            >
              <Tag className="w-4 h-4 text-blue-300" />
              <span>Buy</span>
            </Link>
            <Link
              to="/sell"
              className="px-5 py-2.5 rounded-xl bg-white text-blue-800 font-black text-sm shadow-md flex items-center gap-2 transition-all"
            >
              <DollarSign className="w-4 h-4 text-amber-500" />
              <span>Sell</span>
            </Link>
            <Link
              to="/buyers-choice"
              className="px-5 py-2.5 rounded-xl text-white hover:bg-white/10 font-bold text-sm transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-emerald-300" />
              <span>Buyers Choice</span>
            </Link>
          </div>
        </div>

        {/* Cascading Location & Property Type Dropdowns Row (Identical to Buy Page) */}
        <div className="max-w-7xl mx-auto mt-6 pt-5 border-t border-white/15">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            {/* 1. State */}
            <SearchableSelect
              label="State"
              variant="dark"
              value={formData.state}
              onChange={handleStateSelect}
              options={stateOptions}
              searchPlaceholder="Search state..."
            />

            {/* 2. District */}
            <SearchableSelect
              label="District"
              variant="dark"
              value={formData.district}
              onChange={handleDistrictSelect}
              options={districtOptions}
              searchPlaceholder="Search district..."
            />

            {/* 3. Constituency */}
            <SearchableSelect
              label="Constituency"
              variant="dark"
              value={formData.constituency}
              onChange={handleConstituencySelect}
              options={constituencyOptions}
              searchPlaceholder="Search constituency..."
            />

            {/* 4. Location (Urban / Rural) */}
            <SearchableSelect
              label="Location (Urban / Rural)"
              variant="dark"
              value={formData.locationType}
              onChange={handleLocationTypeSelect}
              options={[
                { value: 'Urban', label: 'Urban (Towns / City)' },
                { value: 'Rural', label: 'Rural (Villages / Mandals)' },
              ]}
              searchPlaceholder="Urban or Rural..."
            />

            {/* 5. Town / Locality / Village */}
            <SearchableSelect
              label="Town / Locality / Village"
              variant="dark"
              value={formData.locality}
              onChange={handleLocalitySelect}
              options={localityOptions.length > 0 ? localityOptions : [formData.constituency]}
              searchPlaceholder="Search 1 Town, Ponnur, Thullur..."
            />

            {/* 6. Property Type */}
            <SearchableSelect
              label="Property Type"
              variant="dark"
              value={activeTab}
              onChange={setActiveTab}
              options={PROPERTY_TYPES.map((pt) => ({ value: pt.id, label: pt.label }))}
              searchPlaceholder="Search property type..."
            />
          </div>
        </div>
      </div>

      {/* 3. MAIN FORM & SIDEBAR (From image copy 9) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {isSubmitted ? (
          <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-5 animate-fade-in">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-black text-emerald-700 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Listing Published Live
              </span>
              <h2 className="text-2xl font-black text-navy-950 mt-3">
                Property Submitted Successfully!
              </h2>
              <p className="text-slate-600 text-sm mt-2">
                Your listing for <strong>Plot Code: {formData.plotCode}</strong> in <strong>{formData.village}</strong> has been authenticated and published to the active Buy Property directory.
              </p>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/buy"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>View in Buy Directory</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  setIsSubmitted(false);
                  setFormData({
                    name: '',
                    contactNumber: '',
                    state: 'Andhra Pradesh',
                    district: 'Guntur',
                    constituency: 'Tadikonda (Amaravati)',
                    locationType: 'Rural',
                    locality: 'Thullur',
                    plotCode: '',
                    plotType: 'Residential',
                    village: 'Thullur',
                    bedrooms: '2 BHK',
                    bathrooms: '2',
                    floorNumber: '',
                    furnishing: 'Semi-Furnished',
                    houseType: 'Independent House',
                    commercialType: 'Commercial Plot',
                    totalPriceDirect: '',
                    road1Facing: 'East',
                    road1Width: '18 Meters',
                    road2Facing: '',
                    road2Width: '',
                    road3Facing: '',
                    road3Width: '',
                    totalAreaSqYds: '',
                    pricePerSqYd: '',
                    agreementTime: '20-30 Days',
                    saleType: 'Resale',
                    postedBy: 'Owner',
                    additionalDetails: '',
                    uploadedImages: []
                  });
                }}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs border border-slate-200"
              >
                Post Another Property
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT / CENTER: TWO-COLUMN SELL FORM (lg:col-span-8) */}
            <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-lg">
              <div className="border-b border-slate-100 pb-4 mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-navy-950 tracking-tight">
                    Sell Your Amaravati Property
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Direct listing for genuine Amaravati landowners, farmers, and investors.
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 shrink-0">
                  Zero Brokerage
                </span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* CASCADING LOCATION & PROPERTY TYPE SECTION (Synced with Buy Page) */}
                <div className="bg-blue-50/60 border border-blue-200 rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-black text-blue-900 uppercase tracking-wider">
                      <MapPin className="w-4 h-4 text-blue-600" />
                      <span>Property Location & Category Details</span>
                    </div>
                    <span className="text-[11px] font-bold text-blue-700 bg-white px-2.5 py-0.5 rounded-full border border-blue-200">
                      Auto-Synced to Buy
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                    {/* State */}
                    <div>
                      <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">State *</label>
                      <select
                        value={formData.state}
                        onChange={(e) => handleStateSelect(e.target.value)}
                        className="w-full text-xs font-semibold px-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      >
                        {stateOptions.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>

                    {/* District */}
                    <SearchableSelect
                      label="District *"
                      variant="light"
                      value={formData.district}
                      onChange={handleDistrictSelect}
                      options={districtOptions}
                      searchPlaceholder="Search district..."
                    />

                    {/* Constituency */}
                    <SearchableSelect
                      label="Constituency *"
                      variant="light"
                      value={formData.constituency}
                      onChange={handleConstituencySelect}
                      options={constituencyOptions}
                      searchPlaceholder="Search constituency..."
                    />

                    {/* Location Type: Urban / Rural */}
                    <div>
                      <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">Location (Urban / Rural) *</label>
                      <select
                        value={formData.locationType}
                        onChange={(e) => handleLocationTypeSelect(e.target.value)}
                        className="w-full text-xs font-semibold px-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      >
                        <option value="Urban">Urban (Towns / City)</option>
                        <option value="Rural">Rural (Villages / Mandals)</option>
                      </select>
                    </div>

                    {/* Locality / Town / Village */}
                    <SearchableSelect
                      label="Town / Locality / Village *"
                      variant="light"
                      value={formData.locality}
                      onChange={handleLocalitySelect}
                      options={localityOptions.length > 0 ? localityOptions : [formData.constituency]}
                      searchPlaceholder="Search 1 Town, Ponnur, Thullur..."
                    />

                    {/* Property Type */}
                    <div>
                      <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">Property Type *</label>
                      <select
                        value={activeTab}
                        onChange={(e) => setActiveTab(e.target.value)}
                        className="w-full text-xs font-semibold px-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      >
                        {PROPERTY_TYPES.map((pt) => (
                          <option key={pt.id} value={pt.id}>{pt.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Dynamic Fields for Apartment Flats / Individual Houses / Commercial */}
                  {(activeTab === 'apartments' || activeTab === 'houses') && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5 pt-3 border-t border-blue-200/70">
                      {activeTab === 'houses' && (
                        <div>
                          <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">House Type *</label>
                          <select
                            name="houseType"
                            value={formData.houseType}
                            onChange={handleChange}
                            className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-200 rounded-xl"
                          >
                            <option value="Independent House">Independent House</option>
                            <option value="Duplex House">Duplex House</option>
                            <option value="Villa">Villa</option>
                          </select>
                        </div>
                      )}
                      <div>
                        <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">Bedrooms (BHK) *</label>
                        <select
                          name="bedrooms"
                          value={formData.bedrooms}
                          onChange={handleChange}
                          className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-200 rounded-xl"
                        >
                          <option value="1 BHK">1 BHK</option>
                          <option value="2 BHK">2 BHK</option>
                          <option value="3 BHK">3 BHK</option>
                          <option value="4 BHK">4+ BHK</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">Bathrooms *</label>
                        <select
                          name="bathrooms"
                          value={formData.bathrooms}
                          onChange={handleChange}
                          className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-200 rounded-xl"
                        >
                          <option value="1">1 Bathroom</option>
                          <option value="2">2 Bathrooms</option>
                          <option value="3">3 Bathrooms</option>
                          <option value="4+">4+ Bathrooms</option>
                        </select>
                      </div>
                      {activeTab === 'apartments' && (
                        <div>
                          <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">Furnishing Status *</label>
                          <select
                            name="furnishing"
                            value={formData.furnishing}
                            onChange={handleChange}
                            className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-200 rounded-xl"
                          >
                            <option value="Furnished">Fully Furnished</option>
                            <option value="Semi-Furnished">Semi-Furnished</option>
                            <option value="Unfurnished">Unfurnished</option>
                          </select>
                        </div>
                      )}
                      <div>
                        <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">
                          {activeTab === 'apartments' ? 'Floor Number' : 'Total Floors'}
                        </label>
                        <input
                          type="text"
                          name="floorNumber"
                          placeholder={activeTab === 'apartments' ? 'e.g. 3rd Floor' : 'e.g. G+1 Duplex'}
                          value={formData.floorNumber}
                          onChange={handleChange}
                          className="w-full text-xs font-medium px-3 py-2 bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === 'commercial' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3 border-t border-blue-200/70">
                      <div>
                        <label className="block text-[11px] font-extrabold text-slate-700 uppercase mb-1">Commercial Type *</label>
                        <select
                          name="commercialType"
                          value={formData.commercialType}
                          onChange={handleChange}
                          className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-200 rounded-xl"
                        >
                          <option value="Commercial Plot">Commercial Plot</option>
                          <option value="Shop / Showroom">Shop / Showroom</option>
                          <option value="Office Space">Office Space</option>
                          <option value="Warehouse">Warehouse</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2-Column Inputs Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* LEFT COLUMN FIELDS */}
                  <div className="space-y-4">
                    {/* Name */}
                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                        Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>

                    {/* Contact Number */}
                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                        Contact Number *
                      </label>
                      <input
                        type="tel"
                        name="contactNumber"
                        required
                        placeholder="e.g. +91 98480 12345"
                        value={formData.contactNumber}
                        onChange={handleChange}
                        className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>

                    {/* Property Reference / Plot Code / Survey No */}
                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                        {activeTab === 'apartments'
                          ? 'Apartment / Flat Name & No *'
                          : activeTab === 'houses'
                          ? 'House Name / Door No *'
                          : activeTab === 'commercial'
                          ? 'Property / Building Name *'
                          : activeTab === 'agricultural'
                          ? 'Survey Number *'
                          : activeTab === 'open_plots'
                          ? 'Plot / Survey Number *'
                          : 'Plot Code *'}
                      </label>
                      <input
                        type="text"
                        name="plotCode"
                        required
                        placeholder={
                          activeTab === 'apartments'
                            ? 'e.g. Sai Residency, Flat 302'
                            : activeTab === 'houses'
                            ? 'e.g. D.No 4-12-8, Sri Nilayam'
                            : activeTab === 'open_plots'
                            ? 'e.g. Plot 42, Sy.No 118/2'
                            : 'e.g. 27-814-4042 or LPS-THU-R-0412'
                        }
                        value={formData.plotCode}
                        onChange={handleChange}
                        className="w-full text-xs font-bold text-blue-900 px-3.5 py-2.5 bg-blue-50/50 border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>

                    {/* Classification (For Plots only) */}
                    {(activeTab === 'lps_plots' || activeTab === '2nd_pooling' || activeTab === 'ravela_airport' || activeTab === 'open_plots') && (
                      <div>
                        <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                          Classification *
                        </label>
                        <select
                          name="plotType"
                          value={formData.plotType}
                          onChange={handleChange}
                          className="w-full text-xs font-semibold px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        >
                          <option value="Residential">Residential</option>
                          <option value="Commercial">Commercial</option>
                        </select>
                      </div>
                    )}

                    {/* Facing & Road Width (Meters) - Road 1 */}
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-3">
                      <div className="text-xs font-black text-slate-800 uppercase flex items-center justify-between">
                        <span>{activeTab === 'apartments' ? 'Flat Facing *' : 'Facing & Road Access *'}</span>
                        <span className="text-[10px] text-blue-600 font-bold">Mandatory</span>
                      </div>
                      <div className={`grid ${activeTab === 'apartments' ? 'grid-cols-1' : 'grid-cols-2'} gap-2`}>
                        {activeTab !== 'agricultural' && (
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Facing</label>
                            <select
                              name="road1Facing"
                              value={formData.road1Facing}
                              onChange={handleChange}
                              className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="East">East</option>
                              <option value="North">North</option>
                              <option value="West">West</option>
                              <option value="South">South</option>
                              <option value="North-East">North-East</option>
                              <option value="South-East">South-East</option>
                            </select>
                          </div>
                        )}
                        {activeTab !== 'apartments' && (
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                              {activeTab === 'agricultural' ? 'Road Access Width' : 'Road Width'}
                            </label>
                            <select
                              name="road1Width"
                              value={formData.road1Width}
                              onChange={handleChange}
                              className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="12 Meters">12 Meters</option>
                              <option value="18 Meters">18 Meters</option>
                              <option value="24 Meters">24 Meters</option>
                              <option value="30 Meters">30 Meters</option>
                              <option value="60 Meters">60+ Meters</option>
                            </select>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Road 2 (Optional Corner Road - Plots only) */}
                    {(activeTab === 'lps_plots' || activeTab === '2nd_pooling' || activeTab === 'ravela_airport' || activeTab === 'open_plots') && (
                      <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
                        <div className="text-xs font-bold text-slate-700 uppercase flex items-center justify-between">
                          <span>Road 2 (Corner / Optional)</span>
                          <span className="text-[10px] text-slate-400">Optional</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            name="road2Facing"
                            value={formData.road2Facing}
                            onChange={handleChange}
                            className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2"
                          >
                            <option value="">No Second Road</option>
                            <option value="North">North Facing</option>
                            <option value="East">East Facing</option>
                            <option value="South">South Facing</option>
                            <option value="West">West Facing</option>
                          </select>
                          <select
                            name="road2Width"
                            value={formData.road2Width}
                            onChange={handleChange}
                            className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2"
                          >
                            <option value="">Width</option>
                            <option value="12 Meters">12 Meters</option>
                            <option value="18 Meters">18 Meters</option>
                            <option value="24 Meters">24 Meters</option>
                          </select>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* RIGHT COLUMN FIELDS */}
                  <div className="space-y-4">
                    {/* Total Area */}
                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                        {activeTab === 'apartments'
                          ? 'Built-up Area (Sq.Ft) *'
                          : activeTab === 'agricultural'
                          ? 'Land Extent (Acres / Cents) *'
                          : 'Total Area (Sq.Yards) *'}
                      </label>
                      <input
                        type="number"
                        name="totalAreaSqYds"
                        required
                        placeholder={activeTab === 'apartments' ? 'e.g. 1250' : activeTab === 'agricultural' ? 'e.g. 2.5' : 'e.g. 200'}
                        value={formData.totalAreaSqYds}
                        onChange={handleChange}
                        className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>

                    {/* Expecting Price */}
                    {(activeTab === 'apartments' || activeTab === 'houses' || activeTab === 'commercial' || activeTab === 'agricultural') ? (
                      <div>
                        <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                          Expected Total Price (₹) *
                        </label>
                        <input
                          type="number"
                          name="totalPriceDirect"
                          required
                          placeholder="e.g. 6500000"
                          value={formData.totalPriceDirect}
                          onChange={handleChange}
                          className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                        {calculatedTotalPrice && (
                          <div className="text-[11px] font-black text-emerald-700 mt-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            Formatted Price: {calculatedTotalPrice}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                          Expecting Price per Sq.Yd (₹) *
                        </label>
                        <input
                          type="number"
                          name="pricePerSqYd"
                          required
                          placeholder="e.g. 48000"
                          value={formData.pricePerSqYd}
                          onChange={handleChange}
                          className="w-full text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                        {calculatedTotalPrice && (
                          <div className="text-[11px] font-black text-emerald-700 mt-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            Total Expected Price: {calculatedTotalPrice}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Agreement Time */}
                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                        Agreement Time *
                      </label>
                      <select
                        name="agreementTime"
                        value={formData.agreementTime}
                        onChange={handleChange}
                        className="w-full text-xs font-semibold px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      >
                        <option value="Spot Agreement">Spot Agreement</option>
                        <option value="10-20 Days">10 - 20 Days</option>
                        <option value="20-30 Days">20 - 30 Days</option>
                        <option value="45 Days">45 Days</option>
                      </select>
                    </div>

                    {/* Sale Type */}
                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                        Sale Type *
                      </label>
                      <select
                        name="saleType"
                        value={formData.saleType}
                        onChange={handleChange}
                        className="w-full text-xs font-semibold px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      >
                        <option value="Resale">Resale</option>
                        <option value="First Sale">First Sale</option>
                      </select>
                    </div>

                    {/* Posted By */}
                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                        Posted By *
                      </label>
                      <select
                        name="postedBy"
                        value={formData.postedBy}
                        onChange={handleChange}
                        className="w-full text-xs font-semibold px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      >
                        <option value="Owner">Owner</option>
                        <option value="Guardian">Guardian</option>
                        <option value="Agent">Agent</option>
                      </select>
                    </div>

                    {/* Additional Details */}
                    <div>
                      <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                        Additional Details
                      </label>
                      <textarea
                        name="additionalDetails"
                        rows={3}
                        placeholder="e.g. Clear link documents, APCRDA returnable certificate available, immediate registration."
                        value={formData.additionalDetails}
                        onChange={handleChange}
                        className="w-full text-xs font-medium px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Photo & Document Upload (Drag and Drop) */}
                <div className="pt-2">
                  <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1">
                    Upload Plot Photos / Documents (Optional)
                  </label>
                  <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      handleFileUpload({ target: { files: e.dataTransfer.files } });
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                      isDragging ? 'border-blue-600 bg-blue-50' : 'border-slate-300 hover:border-blue-400 bg-slate-50/50'
                    }`}
                  >
                    <Upload className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <span className="text-xs font-bold text-slate-700 block">
                      Click to browse or Drag & Drop plot photos / APCRDA layout copies
                    </span>
                    <span className="text-[11px] text-slate-400 mt-1 block">
                      PNG, JPG, PDF up to 10MB
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*,.pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>

                  {/* Uploaded Thumbnails Preview */}
                  {formData.uploadedImages.length > 0 && (
                    <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1">
                      {formData.uploadedImages.map((img, i) => (
                        <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200 shrink-0 group">
                          <img src={img} alt="Uploaded" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeUploadedImage(i)}
                            className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit Action Button */}
                <div className="pt-4">
                  <button
                    type="submit"
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-sm sm:text-base shadow-xl shadow-blue-600/30 ring-4 ring-blue-100 transition-all hover:scale-[1.01] flex items-center justify-center gap-2"
                  >
                    <Check className="w-5 h-5" />
                    <span>Submit Property for Sale</span>
                  </button>
                </div>
              </form>
            </div>

            {/* RIGHT SIDEBAR: INFORMATION FOR SELLERS (lg:col-span-4) */}
            <div className="lg:col-span-4 space-y-5">
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-4">
                  <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                    <Info className="w-5 h-5" />
                  </div>
                  <h3 className="font-black text-navy-950 text-base">
                    Information for Sellers
                  </h3>
                </div>

                <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-800 block">Verified Amaravati Network</strong>
                      Your listing reaches genuine high-intent buyers, NRI investors, and institutional builders looking specifically in Amaravati.
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <DollarSign className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-800 block">Zero Hidden Charges</strong>
                      We believe in complete transparency. No upfront listing fees and zero hidden broker commissions.
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <FileCheck2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-800 block">APCRDA Plot Code Assistance</strong>
                      Our legal specialists can assist in validating your Returnable Plot Certificate, survey coordinates, and town planning compliance.
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-800 block">Direct Seller Screening</strong>
                      Contact details are screened behind verified OTP authentication to prevent nuisance spam calls.
                    </div>
                  </div>
                </div>

                {/* Support Card */}
                <div className="mt-6 pt-5 border-t border-slate-100 bg-slate-50 -mx-6 -mb-6 p-6 rounded-b-3xl">
                  <span className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Need help listing?</span>
                  <div className="text-xs font-bold text-slate-800 mb-2">Speak directly with our Amaravati Plot Desk</div>
                  <a
                    href="tel:+919876543210"
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-700 hover:text-blue-900"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>+91 98765 43210</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

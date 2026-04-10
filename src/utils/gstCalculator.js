export const calculateGST = (items) => {
  let subtotal = 0;
  let totalGST = 0;

  // ✅ STANDARD GST SLABS USED IN REAL HOSPITALS
  const GST_SLABS = [0, 5, 12, 18];

  // ✅ INITIALIZE GST SUMMARY (ALL SLABS MUST EXIST EVEN IF UNUSED)
  const gstSummary = {};
  GST_SLABS.forEach(rate => {
    gstSummary[rate] = {
      taxable: 0,
      gst: 0,
      cgst: 0,
      sgst: 0
    };
  });

  // ✅ Create new array instead of mutating original
  const updatedItems = items.map(item => {
    const qty = Number(item.qty) || 0;
    const rate = Number(item.rate) || 0;
    const gst = Number(item.gst) || 0;

    const base = qty * rate;
    const gstAmount = (base * gst) / 100;

    subtotal += base;
    totalGST += gstAmount;

    // ✅ ADD TO GST SLAB SUMMARY (ONLY IF MATCHES STANDARD SLABS)
    if (gstSummary[gst] !== undefined) {
      gstSummary[gst].taxable += base;
      gstSummary[gst].gst += gstAmount;
    }

    return {
      ...item,
      amount: Number(base.toFixed(2)),
      gstAmount: Number(gstAmount.toFixed(2)),
      total: Number((base + gstAmount).toFixed(2))
    };
  });

  // ✅ FINALIZE GST SUMMARY (CGST + SGST SPLIT)
  Object.keys(gstSummary).forEach(rate => {
    const slab = gstSummary[rate];

    slab.taxable = Number(slab.taxable.toFixed(2));
    slab.gst = Number(slab.gst.toFixed(2));
    slab.cgst = Number((slab.gst / 2).toFixed(2));
    slab.sgst = Number((slab.gst / 2).toFixed(2));
  });

  return {
    items: updatedItems, // ✅ unchanged behavior
    subtotal: Number(subtotal.toFixed(2)),
    cgstTotal: Number((totalGST / 2).toFixed(2)),
    sgstTotal: Number((totalGST / 2).toFixed(2)),
    total: Number((subtotal + totalGST).toFixed(2)),

    // ✅ NEW: PRODUCTION-LEVEL GST SUMMARY
    gstSummary
  };
};
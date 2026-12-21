# Katkoor Towers

Standalone real-estate site: video tour, floor selector, interactive floor plans, 360° room panoramas and tour booking.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

Routes: `/` tour · `/residences` floor selector · `/floor/:n` floor plan · `/room/:n/:room` panorama · `/book` booking.

All data is mock/local: see `src/data.ts`. Bookings are stored in the browser's localStorage. There is no backend yet.

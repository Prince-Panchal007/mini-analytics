# Paper Kite demo website
Run: `python -m http.server 5500`, then open http://localhost:5500

The tracker posts JSON to the `data-endpoint` in each HTML file (default http://localhost:8000/collect).
Your API runs on another port, so it must allow CORS from http://localhost:5500.
Until the API exists, events show as QUEUED in the black panel. Up to 100 are kept and retried on the next page load.
Set `data-debug="false"` to hide the panel.

Event types: page_view, hero_shop_now, product_click, add_to_cart, purchase, page_hidden.

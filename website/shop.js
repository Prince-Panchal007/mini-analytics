(function () {
  function read() { try { return JSON.parse(localStorage.getItem("cart")) || []; } catch (e) { return []; } }
  function save(c) { localStorage.setItem("cart", JSON.stringify(c)); render(); }
  function render() {
    var c = read();
    document.getElementById("count").textContent = c.length;
    var list = document.getElementById("cart");
    if (!list) return;
    list.textContent = "";
    c.forEach(function (i) {
      var li = document.createElement("li");
      li.textContent = i.product + " - Rs " + i.price;
      list.appendChild(li);
    });
    document.getElementById("total").textContent = "Total: Rs " + total(c);
  }
  function total(c) { return c.reduce(function (s, i) { return s + i.price; }, 0); }
  document.addEventListener("click", function (e) {
    var add = e.target.closest("[data-add]");
    if (add) {
      var item = { product: add.dataset.add, price: Number(add.dataset.price) };
      save(read().concat(item));
      track("add_to_cart", item);
      add.textContent = "Added. Add another";
    }
    if (e.target.id === "checkout" && read().length) {
      track("purchase", { items: read().length, value: total(read()) });
      save([]);
      location.href = "thank-you.html";
    }
  });
  render();
})();

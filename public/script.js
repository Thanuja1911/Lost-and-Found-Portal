
const form = document.getElementById("itemForm");
const itemsList = document.getElementById("itemsList");
const message = document.getElementById("message");
const search = document.getElementById("search");

// Submit new item
form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const item = {
        type: document.getElementById("type").value,
        name: document.getElementById("name").value,
        location: document.getElementById("location").value,
        contact: document.getElementById("contact").value,
        description: document.getElementById("description").value
    };

    try {
        const response = await fetch("/add-item", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item)
        });

        const result = await response.json();

        if (!response.ok) throw new Error(result.message);

        message.textContent = result.message;
        form.reset();
        loadItems();
    } catch (error) {
        message.textContent = error.message;
    }
});

// Load all items
async function loadItems(keyword = "") {
    try {
        const url = keyword
            ? `/search?keyword=${encodeURIComponent(keyword)}`
            : "/items";

        const response = await fetch(url);
        if (!response.ok) throw new Error("Could not load items");

        const items = await response.json();
        itemsList.innerHTML = "";

        if (items.length === 0) {
            itemsList.innerHTML = "<p>No items found.</p>";
            return;
        }

        items.forEach(item => {
            const card = document.createElement("div");
            card.className = "item-card";

            const title = document.createElement("h3");
            title.textContent = `${item.type}: ${item.name}`;

            const details = document.createElement("p");
            details.textContent = `Location: ${item.location}`;

            const contact = document.createElement("p");
            contact.textContent = `Contact: ${item.contact}`;

            const description = document.createElement("p");
            description.textContent = `Description: ${item.description || "N/A"}`;

            const status = document.createElement("p");
            status.className = "status";
            status.textContent = `Status: ${item.status}`;

            card.append(title, details, contact, description, status);

            if (item.status !== "Returned") {
                const editButton = document.createElement("button");
                editButton.textContent = "Edit";
                editButton.onclick = () => editItem(item);

                const returnButton = document.createElement("button");
                returnButton.textContent = "Mark Returned";
                returnButton.onclick = () => returnItem(item._id);

                card.append(editButton, returnButton);
            }

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.onclick = () => deleteItem(item._id);

            card.append(deleteButton);
            itemsList.appendChild(card);
        });
    } catch (error) {
        itemsList.textContent = error.message;
    }
}

// Search items
search.addEventListener("input", () => {
    loadItems(search.value.trim());
});

// Edit item
async function editItem(item) {
    const name = prompt("Enter new item name:", item.name);
    if (name === null) return;

    const location = prompt("Enter new location:", item.location);
    if (location === null) return;

    const contact = prompt("Enter new contact:", item.contact);
    if (contact === null) return;

    const description = prompt("Enter new description:", item.description);
    if (description === null) return;

    try {
        const response = await fetch(`/update-item/${item._id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name, location, contact, description,
                status: item.status
            })
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.message);

        alert(result.message);
        loadItems(search.value.trim());
    } catch (error) {
        alert(error.message);
    }
}

// Mark as returned
async function returnItem(id) {
    try {
        const response = await fetch(`/return-item/${id}`, {
            method: "PATCH"
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.message);

        alert(result.message);
        loadItems(search.value.trim());
    } catch (error) {
        alert(error.message);
    }
}

// Delete item
async function deleteItem(id) {
    if (!confirm("Are you sure you want to delete this item?")) return;

    try {
        const response = await fetch(`/delete-item/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.message);

        alert(result.message);
        loadItems(search.value.trim());
    } catch (error) {
        alert(error.message);
    }
}

loadItems();

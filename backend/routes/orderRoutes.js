
const express = require("express");
const ExcelJS = require("exceljs");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const dataFolder = path.join(__dirname, "../data");
const filePath = path.join(dataFolder, "ShopEase_Orders.xlsx");

// Create data folder if it does not exist
if (!fs.existsSync(dataFolder)) {
    fs.mkdirSync(dataFolder, { recursive: true });
}

router.post("/orders", async (req, res) => {
    try {
        const {
            customer,
            items,
            subtotal,
            delivery,
            discount,
            total,
            paymentMethod
        } = req.body;

        // Validate order details
        if (
            !customer ||
            !customer.name ||
            !customer.email ||
            !customer.phone ||
            !customer.address ||
            !customer.city ||
            !customer.pincode ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({
                message: "Incomplete order details!"
            });
        }

        const workbook = new ExcelJS.Workbook();
        let worksheet;

        // Read existing Excel file
        if (fs.existsSync(filePath)) {
            await workbook.xlsx.readFile(filePath);
            worksheet = workbook.getWorksheet("Orders");
        }

        // Create worksheet if it does not exist
        if (!worksheet) {
            worksheet = workbook.addWorksheet("Orders");
        }

        // IMPORTANT: Assign column keys every time,
        // including when an existing Excel file is opened.
        worksheet.columns = [
            { header: "S.No", key: "serial", width: 10 },
            { header: "Order ID", key: "orderId", width: 22 },
            { header: "Customer Name", key: "name", width: 22 },
            { header: "Email", key: "email", width: 28 },
            { header: "Phone", key: "phone", width: 16 },
            { header: "Address", key: "address", width: 35 },
            { header: "City", key: "city", width: 18 },
            { header: "PIN Code", key: "pincode", width: 14 },
            { header: "Ordered Items", key: "items", width: 45 },
            { header: "Subtotal", key: "subtotal", width: 15 },
            { header: "Delivery", key: "delivery", width: 15 },
            { header: "Discount", key: "discount", width: 15 },
            { header: "Final Total", key: "total", width: 15 },
            { header: "Payment Method", key: "payment", width: 22 },
            { header: "Order Date", key: "date", width: 25 },
            { header: "Order Status", key: "status", width: 18 }
        ];

        worksheet.getRow(1).font = { bold: true };

        // Find the next serial number
        const serialValues = worksheet.getColumn(1).values
            .slice(2)
            .filter(value => typeof value === "number");

        const serial = serialValues.length
            ? Math.max(...serialValues) + 1
            : 1;

        const orderId = "SE" + Date.now();

        // Convert product details into text
        const orderedItems = items.map(item =>
            `${item.name} x ${item.quantity} (Rs. ${item.price})`
        ).join(", ");

        // Add order details to Excel
        worksheet.addRow({
            serial: serial,
            orderId: orderId,
            name: customer.name,
            email: customer.email,
            phone: customer.phone,
            address: customer.address,
            city: customer.city,
            pincode: customer.pincode,
            items: orderedItems,
            subtotal: Number(subtotal),
            delivery: Number(delivery),
            discount: Number(discount),
            total: Number(total),
            payment: paymentMethod,
            date: new Date().toLocaleString("en-IN"),
            status: "Order Placed"
        });

        // Save Excel workbook
        await workbook.xlsx.writeFile(filePath);

        console.log("Order saved:", orderId);

        res.status(201).json({
            message: "Order saved successfully!",
            orderId: orderId,
            serialNumber: serial
        });

    } catch (error) {
        console.error("Order saving error:", error);

        res.status(500).json({
            message: "Unable to save order to Excel.",
            error: error.message
        });
    }
});

module.exports = router;

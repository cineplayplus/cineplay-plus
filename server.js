
const express = require("express");
const cors = require("cors");
const mercadopago = require("mercadopago");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;

const client = new mercadopago.MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN
});

const payment = new mercadopago.Payment(client);

app.get("/", (req, res) => {
  res.send("Servidor Cineplus funcionando!");
});

app.post("/criar-pix", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        erro: "Informe seu email"
      });
    }

    const resultado = await payment.create({
      body: {
        transaction_amount: 19.90,
        description: "Assinatura Cineplus",
        payment_method_id: "pix",
        payer: { email }
      }
    });

    res.json({
      id: resultado.id,
      status: resultado.status,
      pix: resultado.point_of_interaction
        ?.transaction_data?.qr_code
    });

  } catch (erro) {
    console.error(erro);
    res.status(500).json({
      erro: "Não foi possível criar o pagamento"
    });
  }
});

app.listen(PORT, () => {
  console.log("Cineplus rodando na porta " + PORT);
});

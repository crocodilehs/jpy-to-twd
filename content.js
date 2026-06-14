document.addEventListener("DOMContentLoaded", function () {
    const yenInput = document.getElementById("yen");
    const twdInput = document.getElementById("twd");
    const toNTDInput = document.getElementById("toNTD");
    const calcBtn = document.getElementById("calcBtn");
    const resultDisplay = document.getElementById("resultDisplay");
    const resultHint = document.getElementById("resultHint");
    const resultCard = document.getElementById("resultCard");
    const rateBadge = document.getElementById("rateBadge");

    fetch("https://tw.rter.info/capi.php")
        .then(response => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.json();
        })
        .then(data => {
            if (!data.USDTWD || !data.USDJPY) {
                rateBadge.textContent = "匯率載入失敗";
                return;
            }

            const usdToTwd = data.USDTWD.Exrate;
            const usdToJpy = data.USDJPY.Exrate;
            const exchangeRate = usdToTwd / usdToJpy;

            rateBadge.textContent = `1 JPY ≈ ${exchangeRate.toFixed(3)} TWD`;

            yenInput.addEventListener("input", function () {
                const yenAmount = parseFloat(yenInput.value);
                if (!isNaN(yenAmount) && yenAmount >= 0) {
                    toNTDInput.value = (yenAmount * exchangeRate).toFixed(3);
                } else {
                    toNTDInput.value = "";
                }
            });

            calcBtn.addEventListener("click", function () {
                const converted = parseFloat(toNTDInput.value);
                const actual = parseFloat(twdInput.value);
                if (isNaN(converted) || isNaN(actual)) {
                    resultDisplay.textContent = "請先輸入金額";
                    resultHint.textContent = "";
                    resultCard.className = "result-card";
                    return;
                }

                const diff = converted - actual;
                const sign = diff >= 0 ? "+" : "";
                resultDisplay.textContent = `${sign}${diff.toFixed(2)} TWD`;

                if (diff > 0) {
                    resultHint.textContent = "換算後比實際付款多";
                    resultCard.className = "result-card positive";
                } else if (diff < 0) {
                    resultHint.textContent = "換算後比實際付款少";
                    resultCard.className = "result-card negative";
                } else {
                    resultHint.textContent = "金額完全相同";
                    resultCard.className = "result-card";
                }
            });
        })
        .catch(error => {
            rateBadge.textContent = "無法取得匯率";
            console.error("匯率載入失敗:", error.message);
        });
});

import React, { useEffect } from "react";
import { useDispatchContext } from "../../../app/MessageProvider";
import requestApi from "../../../common/utilities/requestApi";

interface CardAcceptanceFieldsProps {
  isModal?: boolean;
  cardconnectEnvironment: string;
  onCardTokenization: (cardToken: string, expiry: string) => void;
}

interface CardconnectEvent {
  cardToken: string;
  expiry: string;
  errorMessage?: string;
}

const cssStyles = (isModal: boolean) => {
  const CVVPadding = isModal ? "145" : "65";

  return `
    .error{
      color: #DB4545;
      border-color: #DB4545;
    }
    label{
      font-family: sans-serif;
      font-size: 16px;
      font-weight: 500;
      padding-bottom: 8px;
      display: inline-block;
    }
    input{
      height: 34px;
      font-size: 16px;
      border-radius: 4px;
      padding-left: 10px;
      border: 1px solid #D5D8D9;
      font-weight: normal;
    }
    body{
      margin: 0px;
      height: 100%;
      font-family: Inter;
    }
    select{
      height: 40px;
      font-size: 16px;
      border-radius: 4px;
      padding-left: 10px;
      border: 1px solid #D5D8D9;
      font-weight: normal;
    }
    #ccnumfield{
      width: 96%;
      margin-bottom: 8px;
    }
    #cccvvfield{
      width: 41%;
    }
    #ccexpirymonth{
      width: 25%;
    }
    #ccexpiryyear{
      width: 25%;
    }
    #cccvvlabel{
      margin-left: ${CVVPadding}px;
    }`;
};

const generateCardconnectUrl = (subdomain: string, isModal: boolean) => {
  const defaultParams = new URLSearchParams({
    maskfirsttwo: "true",
    useexpiry: "true",
    usemonthnames: "true",
    usecvv: "true",
    cardnumbernumericonly: "true",
    orientation: "horizontal",
    invalidinputevent: "true",
    tokenizewheninactive: "true",
    enhancedresponse: "true",
    formatinput: "true",
    tokenpropname: "cardToken",
    cardinputmaxlength: "23", // This limits the card number length to 19 because CardConnect inserts spaces
  });
  const url = `https://${subdomain}.cardconnect.com/itoke/ajax-tokenizer.html`;
  return `${url}?${defaultParams.toString()}&css=${encodeURIComponent(
    cssStyles(isModal),
  )}`;
};

function CardAcceptanceFields({
  isModal = false,
  onCardTokenization,
  cardconnectEnvironment,
}: CardAcceptanceFieldsProps) {
  const { dispatchError } = useDispatchContext();

  useEffect(() => {
    const listener = (event: MessageEvent<string>) => {
      if (
        event.origin !== `https://${cardconnectEnvironment}.cardconnect.com`
      ) {
        return;
      }

      const cardconnectEvent = JSON.parse(event.data) as CardconnectEvent;
      const { cardToken, expiry, errorMessage } = cardconnectEvent;

      if (cardToken && expiry && !errorMessage) {
        requestApi("/onboarding/validate_card_details", null, "POST", {
          card_token: cardToken,
          expiry,
        })
          .res(() => {
            onCardTokenization(cardToken, expiry);
          })
          .catch((error: Error) => {
            dispatchError(error.message);
          });
      }
    };

    window.addEventListener("message", listener, false);

    return () => {
      window.removeEventListener("message", listener, false);
    };
  }, [onCardTokenization, cardconnectEnvironment, dispatchError]);

  return (
    <iframe
      id="tokenFrame"
      title="tokenFrame"
      name="tokenFrame"
      src={generateCardconnectUrl(cardconnectEnvironment, isModal)}
      frameBorder="0"
      scrolling="no"
      width="100%"
      height="100%"
      className="fs-exclude"
    />
  );
}

export default CardAcceptanceFields;

import { camelCase } from "lodash";
import { ANSWER_OPTIONS_MAPPING } from "../../partner_search/constants/PartnerSearchConstants";
import {
  OnboardingAnswer__QuestionKeyEnum,
  PartnerSearchDetailViewQuery,
} from "../../generated/dashboard/graphqlSchema";

type Answer = NonNullable<
  PartnerSearchDetailViewQuery["partnerSearch"]
>["answers"][0];

type Answers = NonNullable<
  PartnerSearchDetailViewQuery["partnerSearch"]
>["answers"];

export function filterAnswers(answers: Answers) {
  const filtered = answers.filter(
    (answer) =>
      answer.questionKey !== OnboardingAnswer__QuestionKeyEnum.BeginSearch &&
      answer.answerValue &&
      (answer.questionKey !== "directTransmissionEnabled" ||
        answer.partnerMatch?.partner?.name ||
        answer.partnerMatch?.userReportedPartnerName),
  );
  return filtered;
}

export function modifyAnswer(answer: Answer) {
  const {
    questionText: originalQuestionText,
    questionKey: originalQuestionKey,
    answerValue,
    partnerMatch,
  } = answer;

  const questionKey = camelCase(originalQuestionKey);

  let modifiedQuestionText: string = originalQuestionText;
  if (partnerMatch && questionKey === "directTransmissionEnabled") {
    const { partner, userReportedPartnerName } = partnerMatch;
    const partnerName = partner?.name || userReportedPartnerName || "";
    modifiedQuestionText = `${partnerName}: ${originalQuestionText}`;
  }

  let modifiedAnswerValue: string = answerValue;
  if (questionKey in ANSWER_OPTIONS_MAPPING) {
    modifiedAnswerValue =
      ANSWER_OPTIONS_MAPPING[questionKey].find(
        (obj) => obj.value === answerValue,
      )?.label || "";
  }

  return {
    ...answer,
    questionText: modifiedQuestionText,
    answerValue: modifiedAnswerValue,
  };
}

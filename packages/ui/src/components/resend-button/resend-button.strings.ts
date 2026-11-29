import { defineStrings } from "../../lib/i18n";

export const resendButtonStrings = defineStrings(
  {
    send: "发送验证码",
    resend: "重新发送",
    wait: ({ seconds }: { seconds: number }) => `${seconds} 秒后重发`,
    sent: "验证码已发送",
    ready: "可以重新发送验证码了",
    failed: "验证码发送失败，请稍后再试",
  },
  {
    send: "Send code",
    resend: "Resend",
    wait: ({ seconds }: { seconds: number }) => `Resend in ${seconds}s`,
    sent: "Code sent",
    ready: "You can resend the code now",
    failed: "Couldn't send the code. Try again later.",
  },
);

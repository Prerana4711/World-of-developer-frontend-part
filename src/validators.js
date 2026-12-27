// Only the three checks the app uses, instead of the whole validator library.
import isEmail from "validator/lib/isEmail";
import isURL from "validator/lib/isURL";
import isStrongPassword from "validator/lib/isStrongPassword";

export default { isEmail, isURL, isStrongPassword };

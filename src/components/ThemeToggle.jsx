import { useDispatch, useSelector } from "react-redux";
import { toggleTheme } from "../store";

export default function ThemeToggle() {
  const mode = useSelector((state) => state.theme.mode);
  const dispatch = useDispatch();

  return (
    <button className="btn" type="button" onClick={() => dispatch(toggleTheme())}>
      Tema: {mode === "light" ? "Claro" : "Oscuro"}
    </button>
  );
}

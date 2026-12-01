from pathlib import Path
import re
import streamlit as st
import streamlit.components.v1 as components

ROOT_DIR = Path(__file__).resolve().parent


@st.cache_data(show_spinner=False)
def build_bundled_html() -> str:
    """Inline styles/editor.css and js/*.js into index.html for Streamlit srcdoc rendering."""
    html = (ROOT_DIR / "index.html").read_text(encoding="utf-8")

    def inline_stylesheet(match: re.Match) -> str:
        rel_path = match.group(1)
        css_path = (ROOT_DIR / rel_path).resolve()
        if css_path.is_file():
            css = css_path.read_text(encoding="utf-8")
            return f"<style>\n{css}\n</style>"
        return match.group(0)

    def inline_script(match: re.Match) -> str:
        rel_path = match.group(1)
        js_path = (ROOT_DIR / rel_path).resolve()
        if js_path.is_file():
            js = re.sub(r"</script", r"<\/script", js_path.read_text(encoding="utf-8"), flags=re.IGNORECASE)
            return f"<script>\n{js}\n</script>"
        return match.group(0)

    html = re.sub(
        r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>',
        inline_stylesheet,
        html,
    )
    html = re.sub(
        r'<script\s+src="([^"]+)"(?:\s+defer)?\s*>\s*</script>',
        inline_script,
        html,
    )
    return html


def main() -> None:
    st.set_page_config(
        page_title="PageCraft — Visual Webpage Builder",
        page_icon="🎨",
        layout="wide",
        initial_sidebar_state="collapsed",
    )

    st.markdown(
        """
        <style>
          #MainMenu, footer, header[data-testid="stHeader"], div[data-testid="stToolbar"] {
            display: none !important;
          }
          [data-testid="stAppViewContainer"],
          [data-testid="stMain"],
          [data-testid="stMainBlockContainer"],
          [data-testid="stAppViewBlockContainer"],
          .main .block-container {
            padding: 0 !important;
            margin: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
          }
          iframe[title="streamlit_components_v1.html_v1"],
          .stHtmlFrame,
          iframe {
            display: block !important;
            width: 100% !important;
            height: 100vh !important;
            min-height: 680px !important;
            border: 0 !important;
          }
        </style>
        """,
        unsafe_allow_html=True,
    )

    components.html(build_bundled_html(), height=900, scrolling=False)


if __name__ == "__main__":
    main()

from typing import Final

COURSE_NAMES: Final[dict[str, str]] = {
    "python-bootcamp": "Python Bootcamp",
    "ai-masterclass": "AI Masterclass",
    "linux-for-beginners": "Linux for Beginners",
    "trial": "Trial",
}


def get_course_name(course_type: str) -> str:
    return COURSE_NAMES.get(course_type, course_type.replace("-", " ").title())

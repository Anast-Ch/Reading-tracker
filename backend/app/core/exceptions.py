class EmailAlreadyExistsError(Exception):
    """Пользователь с таким email уже существует."""


class InvalidCredentialsError(Exception):
    """Неверный email или пароль при входе."""


class BookNotFoundError(Exception):
    """Книга не найдена (или принадлежит другому пользователю)."""


class BookValidationError(Exception):
    """Нарушены правила статуса, дат или оценки книги."""


class CoverValidationError(Exception):
    """Файл обложки не прошёл проверку (формат, размер, содержимое)."""


class StatsParamsError(Exception):
    """Несогласованные параметры периода статистики."""


class WrongPasswordError(Exception):
    """Неверный текущий пароль при смене пароля."""


class SearchUnavailableError(Exception):
    """FantLab недоступен: нет сети, таймаут или неожиданный ответ."""


class EditionNotFoundError(Exception):
    """Издание с таким номером на FantLab не найдено."""


class EditionCoverMissingError(Exception):
    """У издания на FantLab нет подходящей картинки обложки."""

"""The model orders editorial cards. Neither side relays untrusted prose."""
import http.client
import json
import re
from threading import Lock
from time import monotonic

MODEL = "open_router/openrouter/free"
INTRO = "Предварительная программа на 13–15 августа 2027 года. ВДНХ, площадь Промышленности, павильон № 55."
TOPICS = {
    "program": ("С чего начать знакомство с программой?", (
        "Выберите в программе день посещения и одно главное событие.",
        "Для знакомства с площадками откройте карту острова и нажмите на метку.",
        "Между лекторием и прогулкой оставьте время на переход и отдых.",
        "Перед выездом сверьте время выбранных встреч в программе.",
    )),
    "movement": ("Хочу больше двигаться на фестивале.", (
        "В программе выберите трек «Движение» и сравните занятия по длительности.",
        "Для короткого занятия посмотрите утреннюю разминку 13 августа.",
        "Если интересна ходьба, найдите занятие с палками 14 августа.",
        "Для спокойного завершения дня посмотрите прогулку 15 августа.",
    )),
    "sleep": ("Хочу разобраться в привычках сна.", (
        "В программе на 14 августа найдите встречу «Сон и ритм большого города».",
        "Для разговора о режиме подумайте, что обычно мешает вовремя лечь спать.",
        "Запишите вопрос о том, как дневной свет связан с режимом сна.",
        "Личные жалобы обсудите со специалистом на индивидуальной консультации.",
    )),
    "nutrition": ("Интересуют продукты и сбалансированное питание.", (
        "Соберите свою тарелку в разделе «Питание долгожителей».",
        "В программе на 14 августа найдите встречу о сезонных продуктах регионов.",
        "Выберите на экомаркете два продукта и сравните составы на упаковке.",
        "Посмотрите лекцию 15 августа о том, как учёные изучают пищевые привычки.",
    )),
    "family": ("Как провести день всей семьёй?", (
        "Посмотрите семейную зарядку в программе 15 августа.",
        "Вместе пройдите «Эко-детектив» и обсудите, что можно проверить по этикетке.",
        "Выберите на острове по одной интересной площадке для каждого.",
        "Для перерыва запланируйте короткую прогулку по парку.",
    )),
    "checkups": ("Как спланировать посещение зоны чекапов?", (
        "Откройте метку зоны чекапов на острове и проверьте условия участия.",
        "В программе на 13 августа найдите встречу о профилактическом осмотре.",
        "Встреча о подготовке к консультации врача запланирована на 15 августа.",
        "Заранее запишите вопросы врачу и обсудите их лично на консультации.",
    )),
    "energy": ("Чем дополнить маршрут из калькулятора?", (
        "Выберите одну привычку из результата калькулятора, которую удобно обсудить на встрече.",
        "Для прогулки откройте в программе трек «Движение».",
        "Если интересен отдых, найдите беседу о сне в лектории 14 августа.",
        "Заложите перерыв между активным занятием и лекцией.",
    )),
    "eco": ("Как научиться проверять экологические обещания на упаковке?", (
        "В «Эко-детективе» потренируйтесь отличать проверяемые сведения от рекламы.",
        "Сравните два похожих продукта по списку ингредиентов и размеру порции.",
        "На экомаркете уточните, кто выдал сертификат и что он подтверждает.",
        "В программе на 13 августа найдите занятие «Этикетка под лупой».",
    )),
    "venue": ("Как сориентироваться на площадке?", (
        "На острове нажмите метку нужной зоны, чтобы узнать о её программе.",
        "В расписании проверьте площадку каждой выбранной встречи.",
        "Сверьте путь к павильону с официальной картой ВДНХ перед выездом.",
        "На месте следуйте указателям к павильону № 55.",
    )),
    "visit": ("Как подготовиться к посещению?", (
        "Откройте раздел для посетителей и проверьте условия входа.",
        "Для участия выберите роль посетителя в форме регистрации.",
        "Составьте маршрут на один день по фильтрам программы.",
        "Перед поездкой сверьте даты и место проведения в карточке Москвы.",
    )),
    "partners": ("Как организации принять участие?", (
        "Сравните форматы участия в разделе «Партнёрам».",
        "Для демонстрации продукта изучите условия для экспонентов.",
        "Если нужен медиапроект, посмотрите формат информационного партнёрства.",
        "Опишите цель участия и выберите подходящую роль в форме заявки.",
    )),
    "contest": ("Как подготовить проект на конкурс?", (
        "В разделе конкурса выберите номинацию, которая подходит вашему проекту.",
        "Кратко опишите аудиторию проекта и способ измерить результат.",
        "Перед подачей проверьте актуальное положение и сроки приёма заявок.",
        "В форме участия выберите роль конкурсанта.",
    )),
}


def compose(intent, message):
    """Use only letter codes. Never reflect model text, tool calls or provider errors."""
    if not isinstance(message, dict) or message.get("stop_reason") != "end_turn":
        return None
    blocks = message.get("content")
    if not isinstance(blocks, list) or not all(isinstance(b, dict) for b in blocks):
        return None
    text = [b.get("text") for b in blocks if b.get("type") == "text"]
    if len(text) != 1 or not isinstance(text[0], str):
        return None
    codes = text[0].strip()
    if not re.fullmatch("[A-D]{2,3}", codes) or len(set(codes)) != len(codes):
        return None
    cards = TOPICS[intent][1]
    return INTRO + "\n" + "\n".join(f"{i}. {cards[ord(c)-65]}" for i, c in enumerate(codes, 1))


class Guide:
    """One local FCC session. Cache at most one successful route per public topic."""

    def __init__(self, port, token):
        self.port = port
        self.token = token
        self.cache = {}
        self.lock = Lock()
        self.retry_at = 0

    def answer(self, intent):
        if intent not in TOPICS:
            return None
        if intent in self.cache:
            return self.cache[intent]
        if not self.lock.acquire(blocking=False):
            return None
        try:
            if intent in self.cache:
                return self.cache[intent]
            if monotonic() < self.retry_at:
                return None
            self.retry_at = monotonic() + 30
            try:
                result = compose(intent, self._request(intent))
            except (OSError, http.client.HTTPException, ValueError, RecursionError):
                return None
            if result:
                self.cache[intent] = result
                self.retry_at = 0
            return result
        finally:
            self.lock.release()

    def _request(self, intent):
        question, cards = TOPICS[intent]
        choices = "\n".join(f"{c}. {card}" for c, card in zip("ABCD", cards))
        payload = {
            "model": MODEL, "stream": False, "max_tokens": 128,
            "system": (
                "Ты гид фестиваля «Здорово на все сто!». " + INTRO +
                " Подбери 2 или 3 разных совета по запросу. Расположи их в логичном порядке. "
                "Ответь только латинскими буквами выбранных советов подряд без пробелов, например BC."
            ),
            "messages": [{"role": "user", "content": question + "\n" + choices}],
        }
        # No environment proxies, redirects, arbitrary hosts or forwarded browser headers.
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=7)
        try:
            conn.request("POST", "/v1/messages", json.dumps(payload, ensure_ascii=False).encode(), {
                "Content-Type": "application/json", "Authorization": "Bearer " + self.token,
                "anthropic-version": "2023-06-01",
            })
            response = conn.getresponse()
            if response.status != 200 or response.headers.get_content_type() != "application/json":
                return None
            data = response.read(16385)
            if len(data) > 16384:
                return None
            return json.loads(data.decode("utf-8"))
        finally:
            conn.close()

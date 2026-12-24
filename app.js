const say = t => $('#msg').text(t).removeClass('d-none');
const row = (tag, cells) => $(tag).append(cells.map(c => $('<td>').text(c)));
function load() {
  $.getJSON('api.php?action=dashboard').done(d => {
    $('#login').addClass('d-none'); $('#app').removeClass('d-none');
    $('#today').text(d.today);
    $('#stock').empty().append(d.medicines.map(m => row('<tr>', [m.name, m.stock, m.reorder || '-'])));
    $('.meds').each(function () {
      const old = this.value;
      $(this).empty().append(d.medicines.map(m => new Option(m.name, m.id)));
      if (old) this.value = old;
    });
    $('#expiring').empty().append(d.expiring.map(b =>
      $('<li class="list-group-item">').text(`${b.name} (${b.batch_no}): ${b.qty} units, ${b.expiry}`)));
  });
}
$('form').on('submit', function (e) {
  e.preventDefault();
  const form = this;
  $.post('api.php?action=' + form.id, $(form).serialize())
    .done(r => { say(r.sale ? `Sale #${r.sale}: Rs. ${r.total}` : 'Done'); form.reset(); load(); })
    .fail(x => say(x.responseJSON?.error || 'Server error. Is MySQL running?'));
});
load();
